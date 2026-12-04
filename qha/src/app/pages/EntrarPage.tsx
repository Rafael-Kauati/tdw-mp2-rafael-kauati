import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import {
  AuthForm,
  describeAuthError,
  ResetPasswordForm,
  safeRedirectPath,
  useAuth,
  type AuthMode,
  type Credentials,
} from '../../modules/auth';
import { useMergeLocalFavorites } from '../favorites/useFavorites';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './EntrarPage.module.css';

type View = AuthMode | 'reset';

export function EntrarPage() {
  useDocumentTitle('Entrar');
  const { status, signIn, signUp, sendPasswordReset } = useAuth();
  const location = useLocation();
  const mergeLocalFavorites = useMergeLocalFavorites();

  const [view, setView] = useState<View>('signIn');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetPending, setResetPending] = useState(false);

  // De onde veio (ex.: /favoritos, /conta). Vem do histórico, por isso só se aceitam caminhos
  // internos. Sem esse estado (login direto em /entrar, sem ter sido redirecionado), vai para /eventos.
  const from = safeRedirectPath((location.state as { from?: unknown } | null)?.from, '/eventos');

  if (status === 'loading') return <p role="status">A verificar a sessão…</p>;
  if (status === 'authenticated') return <Navigate to={from} replace />;

  async function handleSubmit(credentials: Credentials) {
    setPending(true);
    setError(null);
    try {
      const user = await (view === 'signUp' ? signUp : signIn)(credentials);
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

  async function handleResetSubmit(email: string) {
    setResetPending(true);
    setResetError(null);
    try {
      await sendPasswordReset(email);
      setResetSent(true);
    } catch (authError) {
      setResetError(describeAuthError(authError));
    } finally {
      setResetPending(false);
    }
  }

  function backToSignIn() {
    setView('signIn');
    setResetSent(false);
    setResetError(null);
  }

  return (
    <section aria-labelledby="entrar-titulo">
      <h1 id="entrar-titulo" className={styles.heading}>
        {view === 'signUp' ? 'Criar conta' : view === 'reset' ? 'Recuperar palavra-passe' : 'Entrar'}
      </h1>
      {view !== 'reset' && (
        <p className={styles.intro}>
          Com uma conta, os teus favoritos ficam guardados e disponíveis em qualquer dispositivo.
        </p>
      )}

      {view === 'reset' ? (
        <ResetPasswordForm
          pending={resetPending}
          sent={resetSent}
          error={resetError}
          onSubmit={(email) => void handleResetSubmit(email)}
          onBackToSignIn={backToSignIn}
        />
      ) : (
        // key = view: ao alternar entre entrar e criar conta, o formulário recomeça limpo (sem erros antigos).
        <AuthForm
          key={view}
          mode={view}
          pending={pending}
          error={error}
          onSubmit={(credentials) => void handleSubmit(credentials)}
          onToggleMode={() => {
            setView(view === 'signIn' ? 'signUp' : 'signIn');
            setError(null);
          }}
          onForgotPassword={() => setView('reset')}
        />
      )}
    </section>
  );
}
