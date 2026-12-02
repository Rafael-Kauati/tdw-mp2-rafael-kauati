export interface AuthUser {
  uid: string;
  email: string | null;
}

export interface Credentials {
  email: string;
  password: string;
}

/** loading = ainda a ler a sessão guardada; só depois se sabe se há utilizador. */
export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';
