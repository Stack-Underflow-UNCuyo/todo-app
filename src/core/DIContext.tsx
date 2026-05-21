import { createContext, useContext, ReactNode } from 'react';
import { AuthUseCase } from './domain/usecases/AuthUseCase';
import { TodoUseCase } from './domain/usecases/TodoUseCase';
import { FirebaseAuthRepository } from './data/repositories/FirebaseAuthRepository';
import { FirebaseTodoRepository } from './data/repositories/FirebaseTodoRepository';

interface DIContainer {
  authUseCase: AuthUseCase;
  todoUseCase: TodoUseCase;
}

const DIContext = createContext<DIContainer | null>(null);

export function DIProvider({ children }: { children: ReactNode }) {
  const authRepository = new FirebaseAuthRepository();
  const todoRepository = new FirebaseTodoRepository();
  const authUseCase = new AuthUseCase(authRepository);
  const todoUseCase = new TodoUseCase(todoRepository);

  return (
    <DIContext.Provider value={{ authUseCase, todoUseCase }}>
      {children}
    </DIContext.Provider>
  );
}

export function useDIContainer(): DIContainer {
  const container = useContext(DIContext);
  if (!container) {
    throw new Error('useDIContainer must be used within DIProvider');
  }
  return container;
}
