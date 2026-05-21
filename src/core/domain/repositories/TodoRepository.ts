import { Todo } from '../entities/Todo';

export interface TodoRepository {
  observeTodos(userId: string, callback: (todos: Todo[]) => void): () => void;
  createTodo(title: string, userId: string): Promise<Todo>;
  updateTodo(todoId: string, title: string): Promise<void>;
  toggleTodo(todoId: string, isCompleted: boolean): Promise<void>;
  deleteTodo(todoId: string): Promise<void>;
  shareTodo(todoId: string, userEmail: string): Promise<string>;
  removeShare(todoId: string, userId: string): Promise<void>;
  getUserEmails(userIds: string[]): Promise<Record<string, string>>;
}
