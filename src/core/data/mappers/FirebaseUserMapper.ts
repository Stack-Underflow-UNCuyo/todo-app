import { User } from '../../domain/entities/User';
import type { User as FirebaseUser } from 'firebase/auth';

export function firebaseUserMapper(firebaseUser: FirebaseUser): User {
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email ?? '',
  };
}
