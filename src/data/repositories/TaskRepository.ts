import {database} from '../database';
import {TaskModel} from '../models/TaskModel';
import {Q} from '@nozbe/watermelondb';
import {Task, TaskFilter} from '../../domain/models/Task';
import {ITaskRepository} from '../../domain/repositories/ITaskRepository';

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

export class TaskRepository implements ITaskRepository {
  private collection = database.get<TaskModel>('tasks');

  async getAll(): Promise<Task[]> {
    const models = await this.collection.query().fetch();
    return models.map(modelToTask);
  }

  async getByFilter(filter: TaskFilter): Promise<Task[]> {
    let models: TaskModel[];
    if (filter === 'completed') {
      models = await this.collection
        .query(Q.where('completed', true))
        .fetch();
    } else if (filter === 'pending') {
      models = await this.collection
        .query(Q.where('completed', false))
        .fetch();
    } else {
      models = await this.collection.query().fetch();
    }
    return models.map(modelToTask);
  }

  async toggleComplete(id: string, completed: boolean): Promise<void> {
    const models = await this.collection
      .query(Q.where('remote_id', id))
      .fetch();
    if (models.length === 0) {return;}
    await database.write(async () => {
      await models[0].update(record => {
        (record as any)._setRaw('completed', completed);
      });
    });
  }

  async setAttachment(id: string, uri: string): Promise<void> {
    const models = await this.collection
      .query(Q.where('remote_id', id))
      .fetch();
    if (models.length === 0) {return;}
    await database.write(async () => {
      await models[0].update(record => {
        (record as any)._setRaw('attachment_uri', uri);
      });
    });
  }

  async upsertMany(tasks: Task[]): Promise<void> {
    await database.write(async () => {
      const allModels = await this.collection.query().fetch();
      const existingMap = new Map(allModels.map(m => [m.remoteId, m]));

      const ops = tasks.map(task => {
        const existing = existingMap.get(task.id);
        if (existing) {
          return existing.prepareUpdate(record => {
            (record as any)._setRaw('title', task.title);
            (record as any)._setRaw('completed', task.completed);
            (record as any)._setRaw('user_id', task.userId);
          });
        } else {
          return this.collection.prepareCreate(record => {
            (record as any)._setRaw('remote_id', task.id);
            (record as any)._setRaw('title', task.title);
            (record as any)._setRaw('completed', task.completed);
            (record as any)._setRaw('user_id', task.userId);
            (record as any)._setRaw('attachment_uri', null);
          });
        }
      });

      await database.batch(...ops);
    });
  }

  async count(): Promise<number> {
    return this.collection.query().fetchCount();
  }
}

export const taskRepository = new TaskRepository();
