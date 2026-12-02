import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useAuth } from '../../modules/auth';

/** Sair apaga também os favoritos da conta da cache: num computador partilhado, o próximo utilizador não os vê. */
export function useSignOut(): () => Promise<void> {
  const { signOut } = useAuth();
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await signOut();
    queryClient.removeQueries({ queryKey: ['favorites'] });
  }, [signOut, queryClient]);
}
