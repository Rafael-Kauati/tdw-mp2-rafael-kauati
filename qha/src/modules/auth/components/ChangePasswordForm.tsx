import { useId, useState, type FormEvent } from 'react';
import { Button } from '../../ui';
import { validatePasswordChange, type PasswordChangeErrors, type PasswordChangeInput } from '../domain/credentials';
import styles from './AuthForm.module.css';

interface ChangePasswordFormProps {
  pending: boolean;
  /** Mensagem de sucesso a mostrar depois de mudar com êxito (null = nenhuma). */
  success: string | null;
  error: string | null;
  onSubmit: (input: PasswordChangeInput) => void;
}

/** Mudar a palavra-passe estando já autenticado. Pede sempre a palavra-passe atual (reautenticação). */
export function ChangePasswordForm({ pending, success, error, onSubmit }: ChangePasswordFormProps) {
  const currentId = useId();
  const newId = useId();
  const confirmId = useId();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<PasswordChangeErrors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { currentPassword, newPassword, confirmPassword };
    const errors = validatePasswordChange(input);
    setFieldErrors(errors);
    if (errors.currentPassword || errors.newPassword || errors.confirmPassword) return;
    onSubmit(input);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={currentId} className={styles.label}>
          Palavra-passe atual
        </label>
        <input
          id={currentId}
          type="password"
          className={styles.input}
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          aria-invalid={Boolean(fieldErrors.currentPassword)}
          aria-describedby={fieldErrors.currentPassword ? `${currentId}-error` : undefined}
        />
        {fieldErrors.currentPassword && (
          <p id={`${currentId}-error`} className={styles.fieldError}>
            {fieldErrors.currentPassword}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor={newId} className={styles.label}>
          Nova palavra-passe
        </label>
        <input
          id={newId}
          type="password"
          className={styles.input}
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          aria-invalid={Boolean(fieldErrors.newPassword)}
          aria-describedby={fieldErrors.newPassword ? `${newId}-error` : undefined}
        />
        {fieldErrors.newPassword && (
          <p id={`${newId}-error`} className={styles.fieldError}>
            {fieldErrors.newPassword}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor={confirmId} className={styles.label}>
          Confirmar nova palavra-passe
        </label>
        <input
          id={confirmId}
          type="password"
          className={styles.input}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          aria-invalid={Boolean(fieldErrors.confirmPassword)}
          aria-describedby={fieldErrors.confirmPassword ? `${confirmId}-error` : undefined}
        />
        {fieldErrors.confirmPassword && (
          <p id={`${confirmId}-error`} className={styles.fieldError}>
            {fieldErrors.confirmPassword}
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className={styles.formError}>
          {error}
        </p>
      )}
      {success && <p role="status">{success}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? 'A guardar…' : 'Mudar palavra-passe'}
      </Button>
    </form>
  );
}
