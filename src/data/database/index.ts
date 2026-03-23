import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import {schema} from './schema';
import {TaskModel} from '../models/TaskModel';

const adapter = new SQLiteAdapter({
  schema,
  migrations: undefined,
  jsi: true, // Use JSI for better performance
  onSetUpError: (error: Error) => {
    console.error('[WatermelonDB] Setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [TaskModel],
});
