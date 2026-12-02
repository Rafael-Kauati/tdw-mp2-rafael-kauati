import { useMemo } from 'react';
import { Link } from 'react-router';
import {
  EventList,
  EventListSkeleton,
  resolveFavorites,
  useEventsFeed,
  type Event,
  type FavoriteEntry,
} from '../../modules/events';
import { Button, EmptyState } from '../../modules/ui';
import { QueryState } from '../components/QueryState';
import { RouterLink } from '../components/RouterLink';
import {
  describeFavoritesError,
  useAccountFavoritesQuery,
  useRemoveFavorites,
  useToggleFavorite,
} from '../favorites/useFavorites';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './FavoritosPage.module.css';

function getEventHref(event: Event): string {
  return `/eventos/${encodeURIComponent(event.id)}`;
}

/**
 * Favoritos da conta (página protegida: só chega aqui quem tem sessão, ver RequireAuth).
 * Dois pedidos, cada um com o seu estado de carregamento e de erro:
 *   - QUAIS são os favoritos (ids, no Firestore) → useAccountFavoritesQuery;
 *   - os DADOS dos eventos (a API pública)       → useEventsFeed, a mesma cache da listagem.
 */
export function FavoritosPage() {
  useDocumentTitle('Favoritos');
  const favoritesQuery = useAccountFavoritesQuery();
  const feedQuery = useEventsFeed();

  return (
    <section aria-labelledby="favoritos-titulo">
      <h1 id="favoritos-titulo" className={styles.heading}>
        Favoritos
      </h1>

      <QueryState query={favoritesQuery} skeleton={<EventListSkeleton />} describeError={describeFavoritesError}>
        {(entries) =>
          entries.length === 0 ? (
            <EmptyState
              title="Ainda não tens favoritos"
              description="Carrega no coração de um evento para o guardares aqui."
              action={<Link to="/eventos">Ver eventos</Link>}
            />
          ) : (
            <QueryState query={feedQuery} skeleton={<EventListSkeleton />}>
              {(feed) => <FavoritesList entries={entries} events={feed.events} />}
            </QueryState>
          )
        }
      </QueryState>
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
