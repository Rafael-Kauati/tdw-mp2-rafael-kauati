import { ErrorState } from '../../modules/ui';
import styles from './RouteErrorPage.module.css';

/** Último recurso do router: falha no próprio layout ou numa rota. */
export function RouteErrorPage() {
  return (
    <main className={styles.page}>
      <ErrorState
        title="Algo correu mal"
        description="A aplicação encontrou um erro inesperado. Recarregar a página costuma resolver."
        onRetry={() => window.location.reload()}
        retryLabel="Recarregar a página"
      />
    </main>
  );
}