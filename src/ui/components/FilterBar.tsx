import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {useTaskStore} from '../../store/taskStore';
import {TaskFilter} from '../../domain/models/Task';

const FILTERS: {key: TaskFilter; label: string}[] = [
  {key: 'all', label: 'Todas'},
  {key: 'completed', label: 'Completas'},
  {key: 'pending', label: 'Pendientes'},
];

export function FilterBar(): React.JSX.Element {
  const {filter, setFilter} = useTaskStore();

  return (
    <View style={styles.container}>
      {FILTERS.map(f => (
        <TouchableOpacity
          key={f.key}
          style={[styles.tab, filter === f.key && styles.activeTab]}
          onPress={() => setFilter(f.key)}>
          <Text
            style={[styles.label, filter === f.key && styles.activeLabel]}>
            {f.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    marginHorizontal: 12,
    marginVertical: 10,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {backgroundColor: '#e94560'},
  label: {color: '#aaa', fontWeight: '500', fontSize: 13},
  activeLabel: {color: '#fff', fontWeight: 'bold'},
});
