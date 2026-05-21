import { AuthRepository } from '../repositories/AuthRepository';
import { User } from '../entities/User';

export class AuthUseCase {
  constructor(private authRepository: AuthRepository) {}

  async register(email: string, password: string): Promise<User> {
    return this.authRepository.signUp(email, password);
  }

  async login(email: string, password: string): Promise<User> {
    return this.authRepository.signIn(email, password);
  }

  async signInWithGoogle(idToken: string): Promise<User> {
    return this.authRepository.signInWithGoogle(idToken);
  }

  async logout(): Promise<void> {
    return this.authRepository.signOut();
  }

  async getCurrentUser(): Promise<User | null> {
    return this.authRepository.getCurrentUser();
  }

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return this.authRepository.onAuthStateChanged(callback);
  }
}
