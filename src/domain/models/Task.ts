export interface Task {
  id: string;
  title: string;
  completed: boolean;
  userId: number;
  attachmentUri?: string;
  updatedAt: number;
}

export type TaskFilter = 'all' | 'completed' | 'pending';

export interface PhotoResult {
  uri: string;
  fileName?: string;
  width?: number;
  height?: number;
  size?: number;
}
