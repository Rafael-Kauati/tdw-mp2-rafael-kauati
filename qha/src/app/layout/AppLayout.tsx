import { Suspense } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { useAuth } from '../../modules/auth';
import { Button, ErrorBoundary, PageFallback, cx } from '../../modules/ui';
import { useSignOut } from '../auth/useSignOut';
import { APP_NAME } from '../config';
import { useFavoriteEntries } from '../favorites/useFavorites';
import styles from './AppLayout.module.css';

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cx(styles.navLink, isActive && styles.active);
}

export function AppLayout() {
  const { pathname } = useLocation();
  const favoriteCount = useFavoriteEntries().length;
  const { status, user } = useAuth();
  const signOut = useSignOut();

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#conteudo">
        Saltar para o conteúdo
      </a>

      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to="/eventos" className={styles.brand}>
            {APP_NAME}
          </Link>
          <nav aria-label="Principal" className={styles.nav}>
            <NavLink to="/eventos" className={navLinkClass}>
              Eventos
            </NavLink>
            <NavLink to="/favoritos" className={navLinkClass}>
              Favoritos{favoriteCount > 0 ? ` (${favoriteCount})` : ''}
            </NavLink>
            <NavLink to="/sobre" className={navLinkClass}>
              Sobre
            </NavLink>
            {status === 'anonymous' && (
              <NavLink to="/entrar" className={navLinkClass}>
                Entrar
              </NavLink>
            )}
            {status === 'authenticated' && (
              <>
                <NavLink to="/conta" className={navLinkClass} title={user?.email ?? undefined}>
                  <span className={styles.user}>{user?.email}</span>
                </NavLink>
                <Button variant="ghost" onClick={() => void signOut()}>
                  Sair
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="conteudo" className={styles.main}>
        {/* resetKeys=[pathname]: ao navegar, o erro de uma página não "cola" à seguinte, e o
            cabeçalho continua visível se uma página falhar. O Suspense cobre o tempo de download
            do código de cada página (React.lazy, ver app/lazyPages.tsx); os dados de cada página
            continuam com o seu próprio esqueleto, via QueryState. */}
        <ErrorBoundary resetKeys={[pathname]}>
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <footer className={styles.footer}>
        <div className={styles.inner}>
          Dados de{' '}
          <a href="https://www.nocartaz.pt" target="_blank" rel="noopener noreferrer">
            nocartaz.pt
          </a>{' '}
          · Projeto académico TDW/MCTW
        </div>
      </footer>

      {/* Ao voltar atrás repõe o scroll onde estava; ao navegar para a frente sobe ao topo. */}
      <ScrollRestoration />
    </div>
  );
}
