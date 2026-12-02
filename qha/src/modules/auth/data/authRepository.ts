import type { AuthUser, Credentials } from '../domain/types';

/**
 * Contrato de autenticação. O módulo e a UI só conhecem esta interface; o fornecedor (Firebase,
 * Supabase, um servidor próprio…) é uma implementação que quem monta a aplicação injeta.
 */
export interface AuthRepository {
  signUp(credentials: Credentials): Promise<AuthUser>;
  signIn(credentials: Credentials): Promise<AuthUser>;
  signOut(): Promise<void>;
  /**
   * Chama `listener` com a sessão atual (utilizador ou null) assim que a conhece e a cada mudança.
   * Devolve a função que cancela a subscrição.
   */
  subscribe(listener: (user: AuthUser | null) => void): () => void;
}
