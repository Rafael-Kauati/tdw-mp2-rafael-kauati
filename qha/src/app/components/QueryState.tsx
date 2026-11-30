import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { describeEventsError } from '../../modules/events';
import { ErrorState } from '../../modules/ui';

interface QueryStateProps<TData> {
  /** O resultado de um useQuery (ex.: useEventsFeed()). Passa-se inteiro para o TypeScript saber o tipo de `data`. */
  query: UseQueryResult<TData, Error>;
  /** O que mostrar enquanto carrega. Cada página escolhe o esqueleto que combina com o seu conteúdo. */
  skeleton: ReactNode;
  /** Só é chamado quando há dados, por isso `data` nunca é undefined. */
  children: (data: TData) => ReactNode;
  /** Converte o erro numa mensagem; por defeito, a dos eventos. */
  describeError?: (error: unknown) => { title: string; description: string };
}

/**
 * Trata, num só sítio, os três estados de qualquer página que obtém dados:
 *   a carregar → esqueleto · erro → mensagem com "Tentar novamente" · sucesso → conteúdo.
 * Uma página nova que o use não consegue esquecer-se do estado de erro (requisito do guião).
 *
 * Os estados específicos de cada página (lista vazia, "não encontrado") ficam em `children`.
 */
export function QueryState<TData>({
  query,
  skeleton,
  children,
  describeError = describeEventsError,
}: QueryStateProps<TData>) {
  if (query.isPending) return <>{skeleton}</>;

  if (query.isError) {
    const message = describeError(query.error);
    return (
      <ErrorState title={message.title} description={message.description} onRetry={() => void query.refetch()} />
    );
  }

  return <>{children(query.data)}</>;
}
