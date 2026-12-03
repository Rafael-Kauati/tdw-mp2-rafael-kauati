import { ErrorBoundary as ReactErrorBoundary, type FallbackProps } from 'react-error-boundary';
import type { ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface ErrorBoundaryProps {
  children: ReactNode;
  /**
   * Quando um destes valores muda, o erro é esquecido e tenta-se renderizar outra vez
   * (ex.: [pathname], para o erro de uma página não "colar" depois de se navegar para outra).
   */
  resetKeys?: unknown[];
  onError?: (error: unknown, info: { componentStack?: string | null }) => void;
}

function logError(error: unknown, info: { componentStack?: string | null }): void {
  console.error('ErrorBoundary apanhou um erro:', error, info.componentStack);
}

function DefaultFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <ErrorState
      title="Ocorreu um erro inesperado"
      description="Esta secção deixou de funcionar. Podes tentar novamente ou navegar para outra página."
      onRetry={resetErrorBoundary}
    />
  );
}

/**
 * Apanha erros de RENDER nos componentes filhos (incluindo o de um import() de React.lazy que
 * falhe, ex.: sem rede a meio do carregamento) e mostra um estado de erro em vez de deixar a
 * página em branco. Não apanha erros de eventos nem de código assíncrono (esses já passam pelo
 * TanStack Query). Implementado com a biblioteca `react-error-boundary` em vez de uma classe própria.
 */
export function ErrorBoundary({ children, resetKeys, onError = logError }: ErrorBoundaryProps) {
  return (
    <ReactErrorBoundary FallbackComponent={DefaultFallback} resetKeys={resetKeys} onError={onError}>
      {children}
    </ReactErrorBoundary>
  );
}
