import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  EventList,
  EventListSkeleton,
  resolveFavorites,
  useEventsFeed,
  useFavoriteEntries,
  useRemoveFavorites,
  useToggleFavorite,
  type Event,
  type FavoriteEntry,
} from '../../modules/events';
import { Button, EmptyState } from '../../modules/ui';
import { QueryState } from '../components/QueryState';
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
 * Sem favoritos nem sequer espera pelos dados.
 */
export function FavoritosPage() {
  useDocumentTitle('Favoritos');
  const entries = useFavoriteEntries();
  const query = useEventsFeed();

  return (
    <section aria-labelledby="favoritos-titulo">
      <h1 id="favoritos-titulo" className={styles.heading}>
        Favoritos
      </h1>

      {entries.length === 0 ? (
        <EmptyState
          title="Ainda não tens favoritos"
          description="Carrega no coração de um evento para o guardares aqui."
          action={<Link to="/eventos">Ver eventos</Link>}
        />
      ) : (
        <QueryState query={query} skeleton={<EventListSkeleton />}>
          {(feed) => <FavoritesList entries={entries} events={feed.events} />}
        </QueryState>
      )}
    </section>
  );
}

interface FavoritesListProps {
  entries: FavoriteEntry[];
  events: Event[];
}

/** Só é montado quando há favoritos E dados, por isso aqui nada é opcional. */
function FavoritesList({ entries, events }: FavoritesListProps) {
  const toggleFavorite = useToggleFavorite();
  const removeFavorites = useRemoveFavorites();

  const favoriteIds = useMemo(() => new Set(entries.map((entry) => entry.id)), [entries]);
  const resolved = useMemo(() => resolveFavorites(entries, events), [entries, events]);
  const missing = resolved.missingIds.length;

  return (
    <>
      {missing > 0 && (
        <div className={styles.notice} role="status">
          <p className={styles.noticeText}>
            {missing === 1 ? '1 favorito já não está disponível' : `${missing} favoritos já não estão disponíveis`}{' '}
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
