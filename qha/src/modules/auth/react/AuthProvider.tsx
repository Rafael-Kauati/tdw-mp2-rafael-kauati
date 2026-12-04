import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AuthRepository } from '../data/authRepository';
import type { AuthStatus, AuthUser } from '../domain/types';
import { AuthContext, type AuthContextValue } from './authContext';

interface Session {
  status: AuthStatus;
  user: AuthUser | null;
}

function toSession(user: AuthUser | null): Session {
  return user ? { status: 'authenticated', user } : { status: 'anonymous', user: null };
}

interface AuthProviderProps {
  repository: AuthRepository;
  children: ReactNode;
}

/** Guarda a sessão atual e expõe-na por contexto. O repositório é injetado (não se importa o Firebase aqui). */
export function AuthProvider({ repository, children }: AuthProviderProps) {
  const [session, setSession] = useState<Session>({ status: 'loading', user: null });

  // A fonte de verdade é o fornecedor: ele avisa quando a sessão existe, muda ou termina
  // (incluindo ao reabrir a página, com a sessão guardada no browser).
  useEffect(() => repository.subscribe((user) => setSession(toSession(user))), [repository]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...session,
      // Atualizar já a sessão ao entrar evita uma corrida: a página que redireciona depois do login
      // não pode ver "anonymous" só porque o aviso do fornecedor ainda não chegou.
      async signIn(credentials) {
        const user = await repository.signIn(credentials);
        setSession(toSession(user));
        return user;
      },
      async signUp(credentials) {
        const user = await repository.signUp(credentials);
        setSession(toSession(user));
        return user;
      },
      async signOut() {
        await repository.signOut();
        setSession(toSession(null));
      },
      // Não alteram a sessão (o utilizador continua o mesmo): delegam diretamente no repositório.
      sendPasswordReset: repository.sendPasswordReset,
      changePassword: repository.changePassword,
    }),
    [session, repository],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
