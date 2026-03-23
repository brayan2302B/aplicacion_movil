export interface TodoApiItem {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

export interface TodosApiResponse {
  todos: TodoApiItem[];
  total: number;
  skip: number;
  limit: number;
}

const BASE_URL = 'https://dummyjson.com';

export async function fetchAllTodos(): Promise<TodoApiItem[]> {
  const response = await fetch(`${BASE_URL}/todos?limit=150&skip=0`);
  if (!response.ok) {
    throw new Error(`Error de API: ${response.status} ${response.statusText}`);
  }
  const data: TodosApiResponse = await response.json();
  return data.todos;
}
