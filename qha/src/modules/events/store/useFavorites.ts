import { useEffect } from 'react';
import { useStore } from 'zustand';
import { isFavorite, type FavoriteEntry } from '../domain';
import { createFavoritesStore, FAVORITES_STORAGE_KEY } from './favoritesStore';

/** Instância única usada pela aplicação. */
export const favoritesStore = createFavoritesStore();

/*
 * Cada hook subscreve só o que precisa: o componente volta a renderizar quando ESSA fatia muda.
 * Os selectores devolvem valores estáveis (lista, booleano, função). No Zustand 5, um selector
 * que cria um objeto novo a cada chamada (`s => ({ a: s.a, b: s.b })`) causa um ciclo infinito
 * de renders — por isso há um hook por ação em vez de um que devolve todas.
 */

export function useFavoriteEntries(): FavoriteEntry[] {
  return useStore(favoritesStore, (state) => state.entries);
}

export function useIsFavorite(id: string): boolean {
  return useStore(favoritesStore, (state) => isFavorite(state.entries, id));
}

export function useToggleFavorite(): (id: string) => void {
  return useStore(favoritesStore, (state) => state.toggle);
}

export function useRemoveFavorites(): (ids: string[]) => void {
  return useStore(favoritesStore, (state) => state.remove);
}

/**
 * Mantém vários separadores em sintonia. O evento `storage` só dispara nos OUTROS separadores:
 * quando outro altera os favoritos, relemos. Sem isto, um separador desatualizado que guardasse
 * um favorito escreveria por cima da lista do outro.
 */
export function useFavoritesCrossTabSync(): void {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === FAVORITES_STORAGE_KEY) void favoritesStore.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
}
