import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import {
  AuthForm,
  describeAuthError,
  safeRedirectPath,
  useAuth,
  type AuthMode,
  type Credentials,
} from '../../modules/auth';
import { useMergeLocalFavorites } from '../favorites/useFavorites';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './EntrarPage.module.css';

export function EntrarPage() {
  useDocumentTitle('Entrar');
  const { status, signIn, signUp } = useAuth();
  const location = useLocation();
  const mergeLocalFavorites = useMergeLocalFavorites();
  const [mode, setMode] = useState<AuthMode>('signIn');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // De onde veio (ex.: /favoritos). Vem do histórico, por isso só se aceitam caminhos internos.
  const from = safeRedirectPath((location.state as { from?: unknown } | null)?.from, '/favoritos');

  if (status === 'loading') return <p role="status">A verificar a sessão…</p>;
  if (status === 'authenticated') return <Navigate to={from} replace />;

  async function handleSubmit(credentials: Credentials) {
    setPending(true);
    setError(null);
    try {
      const user = await (mode === 'signUp' ? signUp : signIn)(credentials);
      // Juntar os favoritos do browser à conta nunca pode impedir o login.
      await mergeLocalFavorites(user.uid).catch((mergeError: unknown) => {
        console.warn('Não foi possível juntar os favoritos locais à conta:', mergeError);
      });
    } catch (authError) {
      setError(describeAuthError(authError));
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="entrar-titulo">
      <h1 id="entrar-titulo" className={styles.heading}>
        {mode === 'signUp' ? 'Criar conta' : 'Entrar'}
      </h1>
      <p className={styles.intro}>
        Com uma conta, os teus favoritos ficam guardados e disponíveis em qualquer dispositivo.
      </p>

      {/* key = mode: ao alternar entre entrar e criar conta, o formulário recomeça limpo (sem erros antigos). */}
      <AuthForm
        key={mode}
        mode={mode}
        pending={pending}
        error={error}
        onSubmit={(credentials) => void handleSubmit(credentials)}
        onToggleMode={() => {
          setMode(mode === 'signIn' ? 'signUp' : 'signIn');
          setError(null);
        }}
      />
    </section>
  );
}
