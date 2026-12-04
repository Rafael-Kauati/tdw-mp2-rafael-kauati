import { useState } from 'react';
import { Link } from 'react-router';
import { ChangePasswordForm, describeAuthError, useAuth, type PasswordChangeInput } from '../../modules/auth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './ContaPasswordPage.module.css';

/** Página protegida (ver RequireAuth, montada em /conta/password): mudar a palavra-passe da conta atual. */
export function ContaPasswordPage() {
  useDocumentTitle('Mudar palavra-passe');
  const { changePassword } = useAuth();
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(input: PasswordChangeInput) {
    setPending(true);
    setSuccess(null);
    setError(null);
    try {
      await changePassword(input);
      setSuccess('Palavra-passe alterada com sucesso.');
    } catch (authError) {
      setError(describeAuthError(authError));
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="mudar-password-titulo">
      <Link to="/conta" className={styles.back}>
        ← Voltar à conta
      </Link>
      <h1 id="mudar-password-titulo" className={styles.heading}>
        Mudar palavra-passe
      </h1>
      <ChangePasswordForm
        pending={pending}
        success={success}
        error={error}
        onSubmit={(input) => void handleSubmit(input)}
      />
    </section>
  );
}
