import { AuthError, type AuthErrorCode } from '../../../modules/auth';

/**
 * Traduz os códigos do Firebase para os do módulo `auth`. Um Map (e não um objeto) para que um
 * código como "constructor" não encontre uma propriedade herdada do Object.
 * O Firebase devolve "invalid-credential" tanto para palavra-passe errada como para email
 * inexistente: não revela se a conta existe (proteção contra enumeração de emails).
 */
const CODES = new Map<string, AuthErrorCode>([
  ['auth/invalid-credential', 'invalid-credentials'],
  ['auth/invalid-login-credentials', 'invalid-credentials'],
  ['auth/wrong-password', 'invalid-credentials'],
  ['auth/user-not-found', 'invalid-credentials'],
  ['auth/email-already-in-use', 'email-in-use'],
  ['auth/weak-password', 'weak-password'],
  ['auth/invalid-email', 'invalid-email'],
  ['auth/too-many-requests', 'too-many-requests'],
  ['auth/network-request-failed', 'network'],
]);

export function toAuthError(error: unknown): AuthError {
  if (error instanceof AuthError) return error;
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined;
  return new AuthError((typeof code === 'string' && CODES.get(code)) || 'unknown');
}
