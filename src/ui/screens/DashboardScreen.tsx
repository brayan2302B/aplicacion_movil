import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import {database} from '../../data/database';
import {TaskModel} from '../../data/models/TaskModel';
import {Q} from '@nozbe/watermelondb';
import {useTaskStore} from '../../store/taskStore';
import {Task, TaskFilter} from '../../domain/models/Task';
import {TaskItem} from '../components/TaskItem';
import {FilterBar} from '../components/FilterBar';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

function modelToTask(m: TaskModel): Task {
  return {
    id: m.remoteId as string,
    title: m.title as string,
    completed: m.completed as boolean,
    userId: m.userId as number,
    attachmentUri: m.attachmentUri as string | undefined,
    updatedAt: Number(m.updatedAt) || Date.now(),
  };
}

const FILTER_Q: Record<TaskFilter, Q.Clause | null> = {
  all: null,
  completed: Q.where('completed', true),
  pending: Q.where('completed', false),
};

export function DashboardScreen({navigation}: Props): React.JSX.Element {
  const {filter, isSyncing, syncError, syncTasks, toggleTask} =
    useTaskStore();
  const [tasks, setTasks] = useState<TaskModel[]>([]);
  const [hasInitialSynced, setHasInitialSynced] = useState(false);

  // Subscribe to WatermelonDB reactive queries
  useEffect(() => {
    const filterClause = FILTER_Q[filter];
    const query = filterClause
      ? database.get<TaskModel>('tasks').query(filterClause)
      : database.get<TaskModel>('tasks').query();

    const subscription = query.observe().subscribe(models => {
      setTasks(models);
    });

    return () => subscription.unsubscribe();
  }, [filter]);

  // Initial sync on first mount
  useEffect(() => {
    if (!hasInitialSynced) {
      setHasInitialSynced(true);
      database
        .get<TaskModel>('tasks')
        .query()
        .fetchCount()
        .then(count => {
          if (count === 0) {
            syncTasks();
          }
        });
    }
  }, [hasInitialSynced, syncTasks]);

  const handleRefresh = useCallback(async () => {
    await syncTasks();
  }, [syncTasks]);

  const handleToggle = useCallback(
    (id: string, completed: boolean) => {
      toggleTask(id, completed);
    },
    [toggleTask],
  );

  const handleTaskPress = useCallback(
    (taskModel: TaskModel) => {
      navigation.navigate('TaskDetail', {task: modelToTask(taskModel)});
    },
    [navigation],
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />

      {syncError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠️ {syncError}</Text>
        </View>
      ) : null}

      <FilterBar />

      {isSyncing && tasks.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e94560" />
          <Text style={styles.loadingText}>Sincronizando tareas…</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            // @ts-ignore: withObservables types can be tricky
            <TaskItem
              task={item}
              onToggle={handleToggle}
              onPress={handleTaskPress}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No se encontraron tareas.</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={handleRefresh}>
                <Text style={styles.retryText}>Toca para sincronizar</Text>
              </TouchableOpacity>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={isSyncing}
              onRefresh={handleRefresh}
              tintColor="#e94560"
              colors={['#e94560']}
            />
          }
          contentContainerStyle={tasks.length === 0 ? styles.emptyContent : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#0f0f1e'},
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {color: '#aaa', fontSize: 16},
  errorBanner: {
    backgroundColor: '#c0392b',
    padding: 10,
    alignItems: 'center',
  },
  errorText: {color: '#fff', fontSize: 13},
  emptyContent: {flexGrow: 1},
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {color: '#aaa', fontSize: 16},
  retryButton: {
    backgroundColor: '#e94560',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {color: '#fff', fontWeight: 'bold'},
});
