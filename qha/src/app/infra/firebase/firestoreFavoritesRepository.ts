import type { FirebaseApp } from 'firebase/app';
import { collection, doc, getDocs, getFirestore, writeBatch } from 'firebase/firestore';
import { sanitizeFavorites, type FavoritesRepository } from '../../../modules/events';
import { chunk } from './chunk';

// O Firestore aceita até 500 operações por lote; fica-se abaixo, com margem.
const BATCH_SIZE = 400;

/**
 * Favoritos em `users/{userId}/favorites/{eventId}`, um documento por favorito: { id, addedAt }.
 * As regras de segurança do Firestore só deixam cada utilizador aceder à sua própria pasta.
 */
export function createFirestoreFavoritesRepository(app: FirebaseApp): FavoritesRepository {
  const db = getFirestore(app);
  const favorites = (userId: string) => collection(db, 'users', userId, 'favorites');
  // encodeURIComponent: um id com "/" seria lido como um caminho e não como um nome de documento.
  const favoriteRef = (userId: string, id: string) => doc(favorites(userId), encodeURIComponent(id));

  return {
    async list(userId) {
      const snapshot = await getDocs(favorites(userId));
      // Os dados remotos também passam pela validação: não se confia em nada que venha de fora.
      return sanitizeFavorites(snapshot.docs.map((document) => document.data()));
    },

    async add(userId, ids) {
      for (const part of chunk(ids, BATCH_SIZE)) {
        const batch = writeBatch(db);
        for (const id of part) batch.set(favoriteRef(userId, id), { id, addedAt: Date.now() });
        await batch.commit();
      }
    },

    async remove(userId, ids) {
      for (const part of chunk(ids, BATCH_SIZE)) {
        const batch = writeBatch(db);
        for (const id of part) batch.delete(favoriteRef(userId, id));
        await batch.commit();
      }
    },
  };
}
