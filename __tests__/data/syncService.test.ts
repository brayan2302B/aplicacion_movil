import { fetchAllTodos } from '../../src/data/api/todosApi';

// Mock global fetch
global.fetch = jest.fn();

describe('SyncTasksUseCase — API layer', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('maps API todos to Task shape correctly', async () => {
    const mockResponse = {
      todos: [
        {id: 1, todo: 'Buy milk', completed: false, userId: 5},
        {id: 2, todo: 'Walk dog', completed: true, userId: 3},
      ],
      total: 2,
      skip: 0,
      limit: 150,
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchAllTodos();
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(1);
    expect(result[0].todo).toBe('Buy milk');
    expect(result[1].completed).toBe(true);
  });

  it('throws an error on non-ok response', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 503,
      statusText: 'Service Unavailable',
    });

    await expect(fetchAllTodos()).rejects.toThrow('API error: 503');
  });
});
