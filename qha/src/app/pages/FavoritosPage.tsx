import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  describeEventsError,
  EventList,
  EventListSkeleton,
  resolveFavorites,
  useEventsFeed,
  useFavoriteEntries,
  useRemoveFavorites,
  useToggleFavorite,
  type Event,
} from '../../modules/events';
import { Button, EmptyState, ErrorState } from '../../modules/ui';
import { RouterLink } from '../components/RouterLink';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './FavoritosPage.module.css';

function getEventHref(event: Event): string {
  return `/eventos/${encodeURIComponent(event.id)}`;
}

/**
 * Favoritos. Dois estados com origens diferentes, cada um no sítio certo:
 *   - QUAIS são os favoritos (só ids) → store Zustand, persistido no browser;
 *   - os DADOS dos eventos → TanStack Query (a mesma cache da listagem).
 * A página junta os dois. Sem favoritos nem sequer espera pelos dados.
 */
export function FavoritosPage() {
  useDocumentTitle('Favoritos');
  const entries = useFavoriteEntries();
  const toggleFavorite = useToggleFavorite();
  const removeFavorites = useRemoveFavorites();
  const { data, error, isPending, isError, refetch } = useEventsFeed();

  const favoriteIds = useMemo(() => new Set(entries.map((entry) => entry.id)), [entries]);
  const resolved = useMemo(() => (data ? resolveFavorites(entries, data.events) : null), [entries, data]);

  let content: ReactNode;
  if (entries.length === 0) {
    content = (
      <EmptyState
        title="Ainda não tens favoritos"
        description="Carrega no coração de um evento para o guardares aqui."
        action={<Link to="/eventos">Ver eventos</Link>}
      />
    );
  } else if (isPending) {
    content = <EventListSkeleton />;
  } else if (isError) {
    const message = describeEventsError(error);
    content = (
      <ErrorState title={message.title} description={message.description} onRetry={() => void refetch()} />
    );
  } else if (resolved) {
    const missing = resolved.missingIds.length;
    content = (
      <>
        {missing > 0 && (
          <div className={styles.notice} role="status">
            <p className={styles.noticeText}>
              {missing === 1
                ? '1 favorito já não está disponível'
                : `${missing} favoritos já não estão disponíveis`}{' '}
              (o evento terminou ou saiu da agenda).
            </p>
            <Button variant="secondary" onClick={() => removeFavorites(resolved.missingIds)}>
              Remover da lista
            </Button>
          </div>
        )}
        <EventList
          events={resolved.events}
          getHref={getEventHref}
          linkComponent={RouterLink}
          favoriteIds={favoriteIds}
          onToggleFavorite={toggleFavorite}
        />
      </>
    );
  }

  return (
    <section aria-labelledby="favoritos-titulo">
      <h1 id="favoritos-titulo" className={styles.heading}>
        Favoritos
      </h1>
      {content}
    </section>
  );
}
