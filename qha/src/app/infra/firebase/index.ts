import { createFirebaseAuthRepository } from './firebaseAuthRepository';
import { firebaseApp } from './firebaseApp';
import { createFirestoreFavoritesRepository } from './firestoreFavoritesRepository';

/** Raiz de composição: é aqui (e só aqui) que se escolhe o fornecedor. Trocá-lo é mudar este ficheiro. */
export const authRepository = createFirebaseAuthRepository(firebaseApp);
export const favoritesRepository = createFirestoreFavoritesRepository(firebaseApp);
