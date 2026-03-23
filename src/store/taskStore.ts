import {create} from 'zustand';
import {TaskFilter} from '../domain/models/Task';
import {syncTasksUseCase} from '../domain/usecases/SyncTasksUseCase';
import {taskRepository} from '../data/repositories/TaskRepository';

interface TaskStoreState {
  filter: TaskFilter;
  isSyncing: boolean;
  syncError: string | null;
  lastSyncAt: number | null;

  setFilter: (filter: TaskFilter) => void;
  syncTasks: () => Promise<void>;
  toggleTask: (id: string, completed: boolean) => Promise<void>;
  setAttachment: (id: string, uri: string) => Promise<void>;
}

export const useTaskStore = create<TaskStoreState>()((set) => ({
  filter: 'all',
  isSyncing: false,
  syncError: null,
  lastSyncAt: null,

  setFilter: (filter) => set({filter}),

  syncTasks: async () => {
    set({isSyncing: true, syncError: null});
    try {
      await syncTasksUseCase();
      set({lastSyncAt: Date.now()});
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error de sincronización';
      set({syncError: message});
    } finally {
      set({isSyncing: false});
    }
  },

  toggleTask: async (id, completed) => {
    // Optimistic update is handled directly via WatermelonDB reactive query
    await taskRepository.toggleComplete(id, completed);
  },

  setAttachment: async (id, uri) => {
    await taskRepository.setAttachment(id, uri);
  },
}));
