/** API pública do módulo de autenticação. Não depende de nenhum fornecedor (Firebase, etc.). */
export type { AuthRepository } from './data/authRepository';
export type { AuthStatus, AuthUser, Credentials } from './domain/types';
export { AuthError, describeAuthError } from './domain/errors';
export type { AuthErrorCode } from './domain/errors';
export { safeRedirectPath } from './domain/redirect';
export { useAuth } from './react/authContext';
export { AuthProvider } from './react/AuthProvider';
export { AuthForm } from './components/AuthForm';
export type { AuthMode } from './components/AuthForm';
export { ChangePasswordForm } from './components/ChangePasswordForm';
export { ResetPasswordForm } from './components/ResetPasswordForm';
export {
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  validateCredentials,
  validateEmail,
  validatePasswordChange,
} from './domain/credentials';
export type { PasswordChangeErrors, PasswordChangeInput } from './domain/credentials';
export type { PasswordChange } from './data/authRepository';