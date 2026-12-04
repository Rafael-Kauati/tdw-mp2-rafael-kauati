import { useId, useState, type FormEvent } from 'react';
import { Button } from '../../ui';
import { normalizeEmail, validateEmail } from '../domain/credentials';
import styles from './AuthForm.module.css';

interface ResetPasswordFormProps {
  pending: boolean;
  /** true depois de o pedido ser enviado com sucesso (mostra a confirmação em vez do formulário). */
  sent: boolean;
  error: string | null;
  onSubmit: (email: string) => void;
  onBackToSignIn: () => void;
}

/**
 * Pedir a recuperação da palavra-passe. Por segurança, o sucesso NUNCA diz se a conta existe
 * (ver `sendPasswordReset` no fornecedor): a mensagem é sempre a mesma.
 */
export function ResetPasswordForm({ pending, sent, error, onSubmit, onBackToSignIn }: ResetPasswordFormProps) {
  const emailId = useId();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string>();

  if (sent) {
    return (
      <div className={styles.form}>
        <p role="status">
          Se existir uma conta com este email, foi enviado um link para repores a palavra-passe.
        </p>
        <Button variant="secondary" onClick={onBackToSignIn}>
          Voltar a entrar
        </Button>
      </div>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeEmail(email);
    const message = validateEmail(normalized);
    setFieldError(message);
    if (message) return;
    onSubmit(normalized);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <p>Indica o teu email. Se existir uma conta associada, enviamos um link para repores a palavra-passe.</p>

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
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? `${emailId}-error` : undefined}
        />
        {fieldError && (
          <p id={`${emailId}-error`} className={styles.fieldError}>
            {fieldError}
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className={styles.formError}>
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? 'A enviar…' : 'Enviar link'}
      </Button>

      <p className={styles.switch}>
        <button type="button" className={styles.link} onClick={onBackToSignIn}>
          Voltar a entrar
        </button>
      </p>
    </form>
  );
}
