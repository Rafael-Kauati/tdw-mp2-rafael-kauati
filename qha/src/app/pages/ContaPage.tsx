import { Link } from 'react-router';
import { useAuth } from '../../modules/auth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './ContaPage.module.css';

/** Página protegida (ver RequireAuth, montada em /conta): dados da conta e acesso às suas ações. */
export function ContaPage() {
  useDocumentTitle('Conta');
  const { user } = useAuth();

  return (
    <section aria-labelledby="conta-titulo">
      <h1 id="conta-titulo" className={styles.heading}>
        A tua conta
      </h1>
      {user?.email && <p className={styles.email}>{user.email}</p>}

      <Link to="/conta/password" className={styles.action}>
        Mudar palavra-passe
      </Link>
    </section>
  );
}
