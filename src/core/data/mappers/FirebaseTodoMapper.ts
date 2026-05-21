import { Todo } from '../../domain/entities/Todo';
import type { DocumentData } from 'firebase/firestore';

export function firebaseTodoMapper(id: string, data: DocumentData): Todo {
  return {
    id,
    title: data.title ?? '',
    isCompleted: data.isCompleted ?? false,
    ownerId: data.ownerId ?? '',
    sharedWith: data.sharedWith ?? [],
  };
}
