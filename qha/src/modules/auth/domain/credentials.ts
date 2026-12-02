export const MIN_PASSWORD_LENGTH = 6;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CredentialsErrors {
  email?: string;
  password?: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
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

  if (!EMAIL_PATTERN.test(credentials.email.trim())) {
    errors.email = 'Indica um email válido.';
  }

  if (credentials.password.length === 0) {
    errors.password = 'Indica a palavra-passe.';
  } else if (mode === 'signUp' && credentials.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `A palavra-passe tem de ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }

  return errors;
}
