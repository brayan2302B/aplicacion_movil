import {fetchAllTodos} from '../../data/api/todosApi';
import {taskRepository} from '../../data/repositories/TaskRepository';
import {Task} from './models/Task';

function translateTitleToSpanish(text: string): string {
  const dict: Record<string, string> = {
    do: 'hacer', something: 'algo', nice: 'lindo', buy: 'comprar', milk: 'leche', walk: 'pasear', dog: 'perro',
    clean: 'limpiar', room: 'habitación', cook: 'cocinar', dinner: 'cena', go: 'ir', store: 'tienda', read: 'leer',
    book: 'libro', write: 'escribir', code: 'código', create: 'crear', app: 'aplicación', learn: 'aprender', new: 'nuevo',
    language: 'idioma', play: 'jugar', game: 'juego', watch: 'mirar', movie: 'película', listen: 'escuchar',
    music: 'música', take: 'tomar', photo: 'foto', make: 'hacer', call: 'llamar', send: 'enviar', email: 'correo',
    grocery: 'mercado', shopping: 'compras', laundry: 'lavandería', dishes: 'platos', car: 'carro', wash: 'lavar',
    workout: 'entrenar', gym: 'gimnasio', run: 'correr', pay: 'pagar', bills: 'facturas', solve: 'resolver',
    math: 'matemáticas', problem: 'problema', bake: 'hornear', cake: 'pastel', a: 'un', the: 'la', to: 'a', for: 'para',
    my: 'mi', your: 'tu', friend: 'amigo', family: 'familia', today: 'hoy', tomorrow: 'mañana'
  };
  let result = text.toLowerCase();
  for (const [en, es] of Object.entries(dict)) {
    result = result.replace(new RegExp(`\\b${en}\\b`, 'gi'), es);
  }
  return result.charAt(0).toUpperCase() + result.slice(1);
}

export async function syncTasksUseCase(): Promise<void> {
  const todos = await fetchAllTodos();
  const tasks: Task[] = todos.map(t => ({
    id: String(t.id),
    title: translateTitleToSpanish(t.todo),
    completed: t.completed,
    userId: t.userId,
    updatedAt: Date.now(),
  }));
  await taskRepository.upsertMany(tasks);
}
