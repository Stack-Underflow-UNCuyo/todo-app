import { AuthRepository } from '../../domain/repositories/AuthRepository';
import { User } from '../../domain/entities/User';
import { auth, db } from '../../../../firebase-config';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithCredential,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { firebaseUserMapper } from '../mappers/FirebaseUserMapper';

export class FirebaseAuthRepository implements AuthRepository {
  async signUp(email: string, password: string): Promise<User> {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const user = firebaseUserMapper(credential.user);
    await setDoc(doc(db, 'users', user.id), { email: user.email });
    return user;
  }

  async signIn(email: string, password: string): Promise<User> {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return firebaseUserMapper(credential.user);
  }

  async signInWithGoogle(idToken: string): Promise<User> {
    const credential = GoogleAuthProvider.credential(idToken);
    const result = await signInWithCredential(auth, credential);
    const user = firebaseUserMapper(result.user);
    const userDoc = await getDoc(doc(db, 'users', user.id));
    if (!userDoc.exists()) {
      await setDoc(doc(db, 'users', user.id), { email: user.email });
    }
    return user;
  }

  async signOut(): Promise<void> {
    await signOut(auth);
  }

  async getCurrentUser(): Promise<User | null> {
    const currentUser = auth.currentUser;
    return currentUser ? firebaseUserMapper(currentUser) : null;
  }

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      callback(firebaseUser ? firebaseUserMapper(firebaseUser) : null);
    });
    return unsubscribe;
  }
}
