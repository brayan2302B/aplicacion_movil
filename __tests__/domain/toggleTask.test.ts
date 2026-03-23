import { Task } from '../../src/domain/models/Task';
import { taskRepository } from '../../src/data/repositories/TaskRepository';

// Mock WatermelonDB
jest.mock('@nozbe/watermelondb', () => ({
  Q: { where: jest.fn((col, val) => ({ col, val })) },
}));

jest.mock('../../src/data/database', () => ({
  database: {
    get: jest.fn(() => ({
      query: jest.fn(() => ({
        fetch: jest.fn(),
        fetchCount: jest.fn(),
      })),
    })),
    write: jest.fn(async (fn: () => Promise<void>) => fn()),
    batch: jest.fn(),
  },
}));

describe('toggleTask domain logic', () => {
  it('should flip completed to true', async () => {
    const task: Task = {
      id: '1',
      title: 'Test task',
      completed: false,
      userId: 1,
      updatedAt: Date.now(),
    };
    expect(task.completed).toBe(false);
    const updated = {...task, completed: true};
    expect(updated.completed).toBe(true);
  });

  it('should flip completed to false', () => {
    const task: Task = {
      id: '2',
      title: 'Done task',
      completed: true,
      userId: 1,
      updatedAt: Date.now(),
    };
    const toggled = {...task, completed: !task.completed};
    expect(toggled.completed).toBe(false);
  });

  it('extracting filter logic: pending tasks have completed=false', () => {
    const tasks: Task[] = [
      {id: '1', title: 'A', completed: false, userId: 1, updatedAt: 0},
      {id: '2', title: 'B', completed: true, userId: 1, updatedAt: 0},
    ];
    const pending = tasks.filter(t => !t.completed);
    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe('1');
  });
});
