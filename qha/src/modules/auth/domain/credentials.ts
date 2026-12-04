export const MIN_PASSWORD_LENGTH = 6;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CredentialsErrors {
  email?: string;
  password?: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Só a validação do formato do email; reutilizada por validateCredentials e pela recuperação. */
export function validateEmail(email: string): string | undefined {
  return EMAIL_PATTERN.test(email.trim()) ? undefined : 'Indica um email válido.';
}

/**
 * Validação no cliente, só para dar resposta rápida (o servidor volta a validar sempre).
 * Ao entrar não se exige tamanho mínimo: contas antigas podem ter palavras-passe mais curtas.
 */
export function validateCredentials(
  credentials: { email: string; password: string },
  mode: 'signIn' | 'signUp',
): CredentialsErrors {
  const errors: CredentialsErrors = {};
  const emailError = validateEmail(credentials.email);
  if (emailError) errors.email = emailError;

  if (credentials.password.length === 0) {
    errors.password = 'Indica a palavra-passe.';
  } else if (mode === 'signUp' && credentials.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `A palavra-passe tem de ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  return errors;
}

export interface PasswordChangeInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PasswordChangeErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

/** Validação local para mudar a palavra-passe estando já autenticado (não envolve o email). */
export function validatePasswordChange(input: PasswordChangeInput): PasswordChangeErrors {
  const errors: PasswordChangeErrors = {};

  if (input.currentPassword.length === 0) {
    errors.currentPassword = 'Indica a palavra-passe atual.';
  }

  if (input.newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `A nova palavra-passe tem de ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  } else if (input.newPassword === input.currentPassword) {
    errors.newPassword = 'A nova palavra-passe tem de ser diferente da atual.';
  }

  if (input.confirmPassword !== input.newPassword) {
    errors.confirmPassword = 'As palavras-passe não coincidem.';
  }

  return errors;
}
