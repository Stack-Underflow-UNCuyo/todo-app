import { TodoRepository } from '../../domain/repositories/TodoRepository';
import { Todo } from '../../domain/entities/Todo';
import { db } from '../../../../firebase-config';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  arrayUnion,
  arrayRemove,
  documentId,
  Timestamp,
} from 'firebase/firestore';
import { firebaseTodoMapper } from '../mappers/FirebaseTodoMapper';

export class FirebaseTodoRepository implements TodoRepository {
  observeTodos(userId: string, callback: (todos: Todo[]) => void): () => void {
    const todosRef = collection(db, 'todos');

    const ownedQuery = query(todosRef, where('ownerId', '==', userId));
    const sharedQuery = query(todosRef, where('sharedWith', 'array-contains', userId));

    let ownedTodos: Todo[] = [];
    let sharedTodos: Todo[] = [];

    function mergeAndCallback() {
      const map = new Map<string, Todo>();
      for (const todo of ownedTodos) map.set(todo.id, todo);
      for (const todo of sharedTodos) map.set(todo.id, todo);
      callback(Array.from(map.values()));
    }

    const unsubOwned = onSnapshot(ownedQuery, (snapshot) => {
      ownedTodos = snapshot.docs.map((doc) =>
        firebaseTodoMapper(doc.id, doc.data()),
      );
      mergeAndCallback();
    });

    const unsubShared = onSnapshot(sharedQuery, (snapshot) => {
      sharedTodos = snapshot.docs.map((doc) =>
        firebaseTodoMapper(doc.id, doc.data()),
      );
      mergeAndCallback();
    });

    return () => {
      unsubOwned();
      unsubShared();
    };
  }

  async createTodo(title: string, userId: string): Promise<Todo> {
    const todosRef = collection(db, 'todos');
    const docRef = await addDoc(todosRef, {
      title,
      isCompleted: false,
      ownerId: userId,
      sharedWith: [],
      createdAt: Timestamp.now(),
    });
    return {
      id: docRef.id,
      title,
      isCompleted: false,
      ownerId: userId,
      sharedWith: [],
    };
  }

  async updateTodo(todoId: string, title: string): Promise<void> {
    const todoRef = doc(db, 'todos', todoId);
    await updateDoc(todoRef, { title });
  }

  async toggleTodo(todoId: string, isCompleted: boolean): Promise<void> {
    const todoRef = doc(db, 'todos', todoId);
    await updateDoc(todoRef, { isCompleted });
  }

  async deleteTodo(todoId: string): Promise<void> {
    const todoRef = doc(db, 'todos', todoId);
    await deleteDoc(todoRef);
  }

  async shareTodo(todoId: string, userEmail: string): Promise<string> {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('email', '==', userEmail));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      throw new Error('User not found');
    }

    const targetUserId = snapshot.docs[0].id;
    const todoRef = doc(db, 'todos', todoId);
    await updateDoc(todoRef, {
      sharedWith: arrayUnion(targetUserId),
    });

    return targetUserId;
  }

  async removeShare(todoId: string, userId: string): Promise<void> {
    const todoRef = doc(db, 'todos', todoId);
    await updateDoc(todoRef, {
      sharedWith: arrayRemove(userId),
    });
  }

  async getUserEmails(userIds: string[]): Promise<Record<string, string>> {
    const result: Record<string, string> = {};
    if (userIds.length === 0) return result;
    const usersRef = collection(db, 'users');
    for (let i = 0; i < userIds.length; i += 10) {
      const batch = userIds.slice(i, i + 10);
      const q = query(usersRef, where(documentId(), 'in', batch));
      const snapshot = await getDocs(q);
      snapshot.forEach((doc) => {
        result[doc.id] = doc.data().email ?? '';
      });
    }
    return result;
  }
}
