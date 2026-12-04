import { createContext, useContext } from 'react';
import type { PasswordChange } from '../data/authRepository';
import type { AuthStatus, AuthUser, Credentials } from '../domain/types';

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  signIn: (credentials: Credentials) => Promise<AuthUser>;
  signUp: (credentials: Credentials) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  changePassword: (input: PasswordChange) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth tem de ser usado dentro de <AuthProvider>.');
  return value;
}
