export interface Todo {
  id: string;
  title: string;
  isCompleted: boolean;
  ownerId: string;
  sharedWith: string[];
}
