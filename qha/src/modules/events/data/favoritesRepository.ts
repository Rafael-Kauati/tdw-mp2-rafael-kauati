import type { FavoriteEntry } from '../domain';

/**
 * Contrato dos favoritos guardados na conta do utilizador (base de dados remota).
 * Os favoritos de quem não tem sessão ficam no browser (store Zustand) e não passam por aqui.
 */
export interface FavoritesRepository {
  list(userId: string): Promise<FavoriteEntry[]>;
  add(userId: string, ids: string[]): Promise<void>;
  remove(userId: string, ids: string[]): Promise<void>;
}
