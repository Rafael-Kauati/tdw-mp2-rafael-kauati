import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useAuth } from '../../modules/auth';
import {
  idsToMerge,
  isFavorite,
  toggleFavorite,
  useFavoriteEntries as useLocalFavoriteEntries,
  useRemoveFavorites as useRemoveLocalFavorites,
  useToggleFavorite as useToggleLocalFavorite,
  type FavoriteEntry,
} from '../../modules/events';
import { favoritesRepository } from '../infra/firebase';

/*
 * Dois sítios para os favoritos, cada um com a ferramenta certa:
 *   - sem sessão  → store Zustand + localStorage (estado do BROWSER);
 *   - com sessão  → Firestore, lido e alterado com TanStack Query (dados PRIVADOS do utilizador).
 * Estes hooks escondem a diferença: as páginas não sabem qual dos dois estão a usar.
 */

const NO_ENTRIES: FavoriteEntry[] = []; // referência estável (um [] novo a cada render invalidaria memos)
const favoritesKey = (userId: string) => ['favorites', userId] as const;

/** Favoritos da conta. Só corre com sessão; a chave inclui o utilizador para nunca misturar contas. */
export function useAccountFavoritesQuery() {
  const { user } = useAuth();
  const userId = user?.uid ?? '';

  return useQuery({
    queryKey: favoritesKey(userId),
    queryFn: () => favoritesRepository.list(userId),
    enabled: userId !== '',
    staleTime: 5 * 60 * 1000,
  });
}

/** Mutações com atualização otimista: o coração muda logo; se o servidor falhar, volta atrás. */
function useAccountMutations() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.uid ?? '';
  const queryKey = favoritesKey(userId);

  async function applyOptimistically(update: (current: FavoriteEntry[]) => FavoriteEntry[]) {
    await queryClient.cancelQueries({ queryKey }); // um refetch a meio não pode apagar a alteração otimista
    const previous = queryClient.getQueryData<FavoriteEntry[]>(queryKey);
    queryClient.setQueryData<FavoriteEntry[]>(queryKey, (current = NO_ENTRIES) => update(current));
    return { previous };
  }

  function rollback(context: { previous?: FavoriteEntry[] } | undefined) {
    if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
  }

  const toggle = useMutation({
    mutationFn: ({ id, add }: { id: string; add: boolean }) =>
      add ? favoritesRepository.add(userId, [id]) : favoritesRepository.remove(userId, [id]),
    onMutate: ({ id }) => applyOptimistically((current) => toggleFavorite(current, id, Date.now())),
    onError: (_error, _variables, context) => rollback(context),
    onSettled: () => queryClient.invalidateQueries({ queryKey }), // no fim, confirma com o servidor
  });

  const remove = useMutation({
    mutationFn: (ids: string[]) => favoritesRepository.remove(userId, ids),
    onMutate: (ids) => applyOptimistically((current) => current.filter((entry) => !ids.includes(entry.id))),
    onError: (_error, _variables, context) => rollback(context),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  return { toggle: toggle.mutate, remove: remove.mutate };
}

export function useFavoriteEntries(): FavoriteEntry[] {
  const { status } = useAuth();
  const localEntries = useLocalFavoriteEntries();
  const account = useAccountFavoritesQuery();
  return status === 'authenticated' ? (account.data ?? NO_ENTRIES) : localEntries;
}

export function useIsFavorite(id: string): boolean {
  return isFavorite(useFavoriteEntries(), id);
}

export function useToggleFavorite(): (id: string) => void {
  const { status } = useAuth();
  const toggleLocal = useToggleLocalFavorite();
  const { toggle } = useAccountMutations();
  const entries = useFavoriteEntries();

  return useCallback(
    (id: string) => {
      if (status === 'authenticated') toggle({ id, add: !isFavorite(entries, id) });
      else toggleLocal(id);
    },
    [status, toggle, toggleLocal, entries],
  );
}

export function useRemoveFavorites(): (ids: string[]) => void {
  const { status } = useAuth();
  const removeLocal = useRemoveLocalFavorites();
  const { remove } = useAccountMutations();

  return useCallback(
    (ids: string[]) => {
      if (status === 'authenticated') remove(ids);
      else removeLocal(ids);
    },
    [status, remove, removeLocal],
  );
}

/**
 * No login, os favoritos guardados no browser passam para a conta (sem duplicados) e deixam de
 * existir localmente. Se falhar a meio, ficam no browser e tenta-se outra vez no próximo login.
 */
export function useMergeLocalFavorites(): (userId: string) => Promise<void> {
  const queryClient = useQueryClient();
  const localEntries = useLocalFavoriteEntries();
  const removeLocal = useRemoveLocalFavorites();

  return useCallback(
    async (userId: string) => {
      if (localEntries.length === 0) return;
      const remote = await favoritesRepository.list(userId);
      const missing = idsToMerge(localEntries, remote);
      if (missing.length > 0) await favoritesRepository.add(userId, missing);
      removeLocal(localEntries.map((entry) => entry.id));
      await queryClient.invalidateQueries({ queryKey: favoritesKey(userId) });
    },
    [localEntries, removeLocal, queryClient],
  );
}

export function describeFavoritesError(): { title: string; description: string } {
  return {
    title: 'Não foi possível carregar os teus favoritos',
    description: 'Verifica a ligação à Internet e tenta novamente.',
  };
}
