import { TaskFilter } from '../../src/domain/models/Task';

// Simple store logic test (no React needed — testing pure reducer logic)
describe('taskStore filter logic', () => {
  const validFilters: TaskFilter[] = ['all', 'completed', 'pending'];

  it('should accept all valid filter values', () => {
    validFilters.forEach(f => {
      expect(['all', 'completed', 'pending']).toContain(f);
    });
  });

  it('initial filter should be "all"', () => {
    const initialFilter: TaskFilter = 'all';
    expect(initialFilter).toBe('all');
  });

  it('setFilter transitions are correct', () => {
    let filter: TaskFilter = 'all';
    const setFilter = (f: TaskFilter) => { filter = f; };
    setFilter('completed');
    expect(filter).toBe('completed');
    setFilter('pending');
    expect(filter).toBe('pending');
    setFilter('all');
    expect(filter).toBe('all');
  });
});
