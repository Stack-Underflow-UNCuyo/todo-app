import { TodoRepository } from '../repositories/TodoRepository';
import { Todo } from '../entities/Todo';

export class TodoUseCase {
  constructor(private todoRepository: TodoRepository) {}

  observeTodos(userId: string, callback: (todos: Todo[]) => void): () => void {
    return this.todoRepository.observeTodos(userId, callback);
  }

  async createTodo(title: string, userId: string): Promise<Todo> {
    return this.todoRepository.createTodo(title, userId);
  }

  async updateTodo(todoId: string, title: string): Promise<void> {
    return this.todoRepository.updateTodo(todoId, title);
  }

  async toggleTodo(todoId: string, isCompleted: boolean): Promise<void> {
    return this.todoRepository.toggleTodo(todoId, isCompleted);
  }

  async deleteTodo(todoId: string): Promise<void> {
    return this.todoRepository.deleteTodo(todoId);
  }

  async shareTodo(todoId: string, userEmail: string): Promise<string> {
    return this.todoRepository.shareTodo(todoId, userEmail);
  }

  async removeShare(todoId: string, userId: string): Promise<void> {
    return this.todoRepository.removeShare(todoId, userId);
  }

  async getUserEmails(userIds: string[]): Promise<Record<string, string>> {
    return this.todoRepository.getUserEmails(userIds);
  }
}
