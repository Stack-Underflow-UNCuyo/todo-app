import { Todo } from '../core/domain/entities/Todo';

export interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
  selectedTodoId: string | null;
}

export const initialTodoState: TodoState = {
  todos: [],
  isLoading: false,
  error: null,
  selectedTodoId: null,
};

export type TodoAction =
  | { type: 'LOADING' }
  | { type: 'SET_TODOS'; payload: Todo[] }
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'UPDATE_TODO'; payload: { id: string; changes: Partial<Todo> } }
  | { type: 'REMOVE_TODO'; payload: string }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_SELECTED_TODO_ID'; payload: string | null }
  | { type: 'CLEAR_SELECTED_TODO_ID' };

export function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'LOADING':
      return { ...state, isLoading: true, error: null };
    case 'SET_TODOS':
      return { ...state, todos: action.payload, isLoading: false, error: null };
    case 'ADD_TODO':
      return { ...state, todos: [action.payload, ...state.todos] };
    case 'UPDATE_TODO':
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.payload.id
            ? { ...t, ...action.payload.changes }
            : t,
        ),
      };
    case 'REMOVE_TODO':
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.payload),
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_SELECTED_TODO_ID':
      return { ...state, selectedTodoId: action.payload };
    case 'CLEAR_SELECTED_TODO_ID':
      return { ...state, selectedTodoId: null };
    default:
      return state;
  }
}
