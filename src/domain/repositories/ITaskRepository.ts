import { Task, TaskFilter } from '../models/Task';

export interface ITaskRepository {
  getAll(): Promise<Task[]>;
  getByFilter(filter: TaskFilter): Promise<Task[]>;
  toggleComplete(id: string, completed: boolean): Promise<void>;
  setAttachment(id: string, uri: string): Promise<void>;
  upsertMany(tasks: Task[]): Promise<void>;
  count(): Promise<number>;
}
