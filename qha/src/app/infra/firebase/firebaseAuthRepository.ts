import type { FirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { AuthError, type AuthRepository, type AuthUser } from '../../../modules/auth';
import { toAuthError } from './mapFirebaseAuthError';

function toAuthUser(user: User): AuthUser {
  return { uid: user.uid, email: user.email };
}

function rawFirebaseCode(error: unknown): string | undefined {
  return typeof error === 'object' && error !== null && 'code' in error
    ? (error as { code: unknown }).code?.toString()
    : undefined;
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

    async sendPasswordReset(email) {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (error) {
        // Projetos criados a partir de set/2023 já têm "email enumeration protection" ativa por
        // defeito, e o Firebase nem chega a lançar este código; isto é só uma defesa adicional,
        // para a mensagem ser sempre a mesma mesmo que a proteção alguma vez esteja desligada.
        if (rawFirebaseCode(error) === 'auth/user-not-found') return;
        throw toAuthError(error);
      }
    },

    async changePassword({ currentPassword, newPassword }) {
      const user = auth.currentUser;
      if (!user?.email) throw new AuthError('unknown');

      // Mudar a palavra-passe é uma operação "sensível": o Firebase exige sessão recente, por
      // isso reautentica-se sempre primeiro com a palavra-passe atual indicada no formulário.
      try {
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
      } catch {
        throw new AuthError('wrong-current-password');
      }

      try {
        await updatePassword(user, newPassword);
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
