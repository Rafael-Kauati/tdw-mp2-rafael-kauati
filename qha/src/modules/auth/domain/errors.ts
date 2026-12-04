/** Erros de autenticação já "traduzidos": a UI nunca vê códigos de um fornecedor específico. */
export type AuthErrorCode =
  | 'invalid-credentials'
  | 'wrong-current-password'
  | 'email-in-use'
  | 'weak-password'
  | 'invalid-email'
  | 'too-many-requests'
  | 'network'
  | 'unknown';

export class AuthError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode) {
    super(`Erro de autenticação: ${code}`);
    this.name = 'AuthError';
    this.code = code;
  }
}

const MESSAGES: Record<AuthErrorCode, string> = {
  'invalid-credentials': 'Email ou palavra-passe incorretos.',
  'wrong-current-password': 'A palavra-passe atual está incorreta.',
  'email-in-use': 'Já existe uma conta com este email. Tenta entrar.',
  'weak-password': 'A palavra-passe é demasiado fraca. Usa pelo menos 6 caracteres.',
  'invalid-email': 'O email não é válido.',
  'too-many-requests': 'Demasiadas tentativas. Espera um pouco e tenta de novo.',
  network: 'Sem ligação. Verifica a Internet e tenta de novo.',
  unknown: 'Não foi possível concluir. Tenta de novo.',
};

/** Mensagem para o utilizador; qualquer erro que não seja um AuthError cai na mensagem genérica. */
export function describeAuthError(error: unknown): string {
  return MESSAGES[error instanceof AuthError ? error.code : 'unknown'];
}
