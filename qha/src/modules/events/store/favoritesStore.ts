import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { sanitizeFavorites, toggleFavorite, type FavoriteEntry } from '../domain';

export const FAVORITES_STORAGE_KEY = 'events.favorites';

export interface FavoritesState {
  entries: FavoriteEntry[];
  toggle: (id: string) => void;
  remove: (ids: string[]) => void;
  clear: () => void;
}

/** Lê `entries` do que veio do storage, sem confiar na forma (pode estar corrompido). */
function entriesFrom(persisted: unknown): unknown {
  return typeof persisted === 'object' && persisted !== null && 'entries' in persisted
    ? (persisted as { entries: unknown }).entries
    : undefined;
}

/**
 * Fábrica do store: recebe o storage como parâmetro (por defeito o localStorage), o que permite
 * testá-lo em Node com um storage em memória e usá-lo noutros ambientes.
 * A lógica de negócio (toggle, validação) está em domain/favorites.ts; aqui só se liga ao Zustand.
 */
export function createFavoritesStore(storage?: StateStorage) {
  return createStore<FavoritesState>()(
    persist(
      (set) => ({
        entries: [],
        toggle: (id) => set((state) => ({ entries: toggleFavorite(state.entries, id, Date.now()) })),
        remove: (ids) => set((state) => ({ entries: state.entries.filter((entry) => !ids.includes(entry.id)) })),
        clear: () => set({ entries: [] }),
      }),
      {
        name: FAVORITES_STORAGE_KEY,
        version: 1,
        // Se o localStorage não existir ou estiver bloqueado, o Zustand continua só em memória.
        storage: createJSONStorage(() => storage ?? localStorage),
        // Só os dados são persistidos; as funções não.
        partialize: (state) => ({ entries: state.entries }),
        // Todo o conteúdo vindo do storage passa pela validação.
        merge: (persisted, current) => ({ ...current, entries: sanitizeFavorites(entriesFrom(persisted)) }),
      },
    ),
  );
}

export type FavoritesStore = ReturnType<typeof createFavoritesStore>;
