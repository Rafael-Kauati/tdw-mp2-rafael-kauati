import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../modules/auth';

/**
 * Rota "porteiro": só deixa passar quem tem sessão. Quem não tem vai para /entrar, e depois do login
 * volta ao sítio que queria. Enquanto a sessão guardada ainda está a ser lida (`loading`) não se
 * decide nada: redirecionar já mandaria para o login quem apenas recarregou a página.
 * Isto protege a INTERFACE; os dados estão protegidos pelas regras do Firestore (no servidor).
 */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <p role="status">A verificar a sessão…</p>;
  }

  if (status === 'anonymous') {
    return <Navigate to="/entrar" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  return <Outlet />;
}
