import { useId, useState, type FormEvent } from 'react';
import { Button } from '../../ui';
import { normalizeEmail, validateCredentials, type CredentialsErrors } from '../domain/credentials';
import type { Credentials } from '../domain/types';
import styles from './AuthForm.module.css';

export type AuthMode = 'signIn' | 'signUp';

interface AuthFormProps {
  mode: AuthMode;
  pending: boolean;
  /** Erro devolvido pelo servidor (ex.: "Email ou palavra-passe incorretos."). */
  error: string | null;
  onSubmit: (credentials: Credentials) => void;
  onToggleMode: () => void;
  /** Só mostrado ao entrar (não faz sentido ao criar conta, que ainda não tem palavra-passe definida). */
  onForgotPassword?: () => void;
}

/** Formulário de entrar / criar conta. Só props: não conhece o fornecedor nem o router. */
export function AuthForm({ mode, pending, error, onSubmit, onToggleMode, onForgotPassword }: AuthFormProps) {
  const emailId = useId();
  const passwordId = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<CredentialsErrors>({});
  const isSignUp = mode === 'signUp';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const credentials = { email: normalizeEmail(email), password };
    const errors = validateCredentials(credentials, mode);
    setFieldErrors(errors);
    if (errors.email || errors.password) return;
    onSubmit(credentials);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={emailId} className={styles.label}>
          Email
        </label>
        <input
          id={emailId}
          type="email"
          className={styles.input}
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? `${emailId}-error` : undefined}
        />
        {fieldErrors.email && (
          <p id={`${emailId}-error`} className={styles.fieldError}>
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor={passwordId} className={styles.label}>
          Palavra-passe
        </label>
        <input
          id={passwordId}
          type="password"
          className={styles.input}
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldErrors.password ? `${passwordId}-error` : undefined}
        />
        {fieldErrors.password && (
          <p id={`${passwordId}-error`} className={styles.fieldError}>
            {fieldErrors.password}
          </p>
        )}
        {!isSignUp && onForgotPassword && (
          <button type="button" className={styles.forgotLink} onClick={onForgotPassword}>
            Esqueceste-te da palavra-passe?
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className={styles.formError}>
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? 'A aguardar…' : isSignUp ? 'Criar conta' : 'Entrar'}
      </Button>

      <p className={styles.switch}>
        {isSignUp ? 'Já tens conta?' : 'Ainda não tens conta?'}{' '}
        <button type="button" className={styles.link} onClick={onToggleMode}>
          {isSignUp ? 'Entrar' : 'Criar conta'}
        </button>
      </p>
    </form>
  );
}
