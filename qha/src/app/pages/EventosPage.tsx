import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  EventList,
  EventListSkeleton,
  FiltersBar,
  hasActiveFilters,
  Pagination,
  useEventsFeed,
  useEventsSearch,
  type Event,
} from '../../modules/events';
import { Button, EmptyState } from '../../modules/ui';
import { QueryState } from '../components/QueryState';
import { RouterLink } from '../components/RouterLink';
import { useFavoriteEntries, useToggleFavorite } from '../favorites/useFavorites';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './EventosPage.module.css';

function getEventHref(event: Event): string {
  return `/eventos/${encodeURIComponent(event.id)}`;
}

/** Página: o título e a gestão de carregamento/erro. O resto só existe quando já há dados. */
export function EventosPage() {
  useDocumentTitle('Eventos');
  const query = useEventsFeed();

  return (
    <section aria-labelledby="eventos-titulo">
      <h1 id="eventos-titulo" className={styles.heading}>
        Eventos
      </h1>

      <QueryState query={query} skeleton={<EventListSkeleton />}>
        {(feed) => <EventosResults events={feed.events} />}
      </QueryState>
    </section>
  );
}

/**
 * Pesquisa e resultados. A ligação "URL → filtros → resultados → URL" vive em useEventsSearch
 * (modules/events): esta página só traduz o URLSearchParams do React Router para a forma que o
 * hook pede, liga os favoritos (Zustand ou conta, ver app/favorites/useFavorites) e desenha o ecrã.
 */
function EventosResults({ events }: { events: Event[] }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters, facets, page, updateFilters, resetFilters } = useEventsSearch(events, {
    params: searchParams,
    setParams: setSearchParams,
  });

  const favoriteEntries = useFavoriteEntries();
  const toggleFavorite = useToggleFavorite();
  const favoriteIds = useMemo(() => new Set(favoriteEntries.map((entry) => entry.id)), [favoriteEntries]);

  return (
    <>
      <FiltersBar filters={filters} facets={facets} onChange={updateFilters} onReset={resetFilters} />

      <p role="status" className={styles.summary}>
        {page.total} {page.total === 1 ? 'resultado' : 'resultados'}
      </p>

      {page.total === 0 ? (
        <EmptyState
          title="Nenhum evento encontrado"
          description="Experimenta alargar as datas ou remover algum filtro."
          action={
            hasActiveFilters(filters) ? (
              <Button variant="secondary" onClick={resetFilters}>
                Limpar filtros
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <EventList
            events={page.items}
            getHref={getEventHref}
            linkComponent={RouterLink}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
          <Pagination page={page.page} pageCount={page.pageCount} onPageChange={(p) => updateFilters({ page: p })} />
        </>
      )}
    </>
  );
}
