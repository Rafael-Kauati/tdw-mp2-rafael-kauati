import type { FirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import type { AuthRepository, AuthUser } from '../../../modules/auth';
import { toAuthError } from './mapFirebaseAuthError';

function toAuthUser(user: User): AuthUser {
  return { uid: user.uid, email: user.email };
}

/** Implementação do contrato `AuthRepository` com o Firebase Authentication (email e palavra-passe). */
export function createFirebaseAuthRepository(app: FirebaseApp): AuthRepository {
  const auth = getAuth(app);

  return {
    async signUp({ email, password }) {
      try {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        return toAuthUser(credential.user);
      } catch (error) {
        throw toAuthError(error);
      }
    },

    async signIn({ email, password }) {
      try {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        return toAuthUser(credential.user);
      } catch (error) {
        throw toAuthError(error);
      }
    },

    async signOut() {
      try {
        await firebaseSignOut(auth);
      } catch (error) {
        throw toAuthError(error);
      }
    },

    // O Firebase guarda a sessão no browser e chama isto ao arrancar, por isso o utilizador
    // continua autenticado depois de recarregar a página.
    subscribe(listener) {
      return onAuthStateChanged(auth, (user) => listener(user ? toAuthUser(user) : null));
    },
  };
}
