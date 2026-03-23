import React, {useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Image,
} from 'react-native';
import {TaskModel} from '../../data/models/TaskModel';
import {AvatarView} from './AvatarView';
import withObservables from '@nozbe/with-observables';

interface Props {
  task: TaskModel;
  onToggle: (id: string, completed: boolean) => void;
  onPress: (task: TaskModel) => void;
}

function TaskItemComponent({task, onToggle, onPress}: Props): React.JSX.Element {
  const handleToggle = useCallback(
    (value: boolean) => {
      onToggle(task.remoteId, value);
    },
    [task.remoteId, onToggle],
  );

  return (
    <TouchableOpacity
      style={[styles.container, task.completed && styles.completed]}
      onPress={() => onPress(task)}
      activeOpacity={0.8}>
      <AvatarView name={task.title} style={styles.avatar} />

      <View style={styles.content}>
        <Text
          style={[styles.title, task.completed && styles.titleCompleted]}
          numberOfLines={2}>
          {task.title}
        </Text>
        <Text style={styles.userId}>Usuario #{task.userId}</Text>
      </View>

      {task.attachmentUri ? (
        <Image
          source={{uri: `file://${task.attachmentUri}`}}
          style={styles.thumbnail}
        />
      ) : null}

      <Switch
        value={task.completed}
        onValueChange={handleToggle}
        trackColor={{false: '#444', true: '#e9456040'}}
        thumbColor={task.completed ? '#e94560' : '#888'}
      />
    </TouchableOpacity>
  );
}

export const TaskItem = withObservables(['task'], ({task}: {task: TaskModel}) => ({
  task,
}))(TaskItemComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213e',
    marginHorizontal: 12,
    marginVertical: 5,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    elevation: 2,
  },
  completed: {backgroundColor: '#0d1b2a'},
  avatar: {width: 44, height: 44},
  content: {flex: 1},
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  titleCompleted: {
    color: '#666',
    textDecorationLine: 'line-through',
  },
  userId: {color: '#666', fontSize: 11, marginTop: 2},
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#333',
  },
});
