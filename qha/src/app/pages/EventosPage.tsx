import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  applyFilterPatch,
  computeFacets,
  DEFAULT_FILTERS,
  EventList,
  EventListSkeleton,
  FiltersBar,
  filterEvents,
  hasActiveFilters,
  Pagination,
  paginate,
  parseFilters,
  serializeFilters,
  sortEvents,
  todayInLisbon,
  useEventsFeed,
  type Event,
  type EventFilters,
} from '../../modules/events';
import { Button, EmptyState } from '../../modules/ui';
import { QueryState } from '../components/QueryState';
import { RouterLink } from '../components/RouterLink';
import { useFavoriteEntries, useToggleFavorite } from '../favorites/useFavorites';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import styles from './EventosPage.module.css';

const PAGE_SIZE = 24;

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
 * Pesquisa e resultados. Cada tipo de estado vive no sítio certo:
 *   - URL → filtros, ordenação e página (links partilháveis);
 *   - TanStack Query → os dados da API (chegam por `events`);
 *   - Zustand → os favoritos (estado do browser, persistido).
 *   URL → parseFilters → filtrar/ordenar/paginar → ecrã
 *   ecrã → updateFilters → serializeFilters → URL
 */
function EventosResults({ events }: { events: Event[] }) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Objeto novo a cada parse: o useMemo mantém a mesma referência enquanto o URL não muda.
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  // Calculado uma única vez na montagem (o inicializador do useState só corre na primeira vez).
  const [today] = useState(todayInLisbon);

  const favoriteEntries = useFavoriteEntries();
  const toggleFavorite = useToggleFavorite();
  const favoriteIds = useMemo(() => new Set(favoriteEntries.map((entry) => entry.id)), [favoriteEntries]);

  // ~5700 eventos: filtrar + ordenar + facetas (medido: ~8 ms). Guardar um favorito re-renderiza
  // este componente SEM mudar events/filters/today: aí o useMemo evita recalcular tudo.
  const view = useMemo(() => {
    const matches = sortEvents(filterEvents(events, filters, today), filters.sort, today);
    return {
      facets: computeFacets(events, filters, today),
      page: paginate(matches, filters.page, PAGE_SIZE),
    };
  }, [events, filters, today]);

  const updateFilters = useCallback(
    (patch: Partial<EventFilters>) => {
      const keys = Object.keys(patch);
      // Escrever na pesquisa substitui a entrada do histórico (senão "voltar" passaria letra a letra).
      const onlyQuery = keys.length === 1 && keys[0] === 'q';
      setSearchParams(serializeFilters(applyFilterPatch(filters, patch)), { replace: onlyQuery });
    },
    [filters, setSearchParams],
  );

  // Limpar filtros mantém a ordenação escolhida: ordenar não é filtrar.
  const resetFilters = useCallback(() => {
    setSearchParams(serializeFilters({ ...DEFAULT_FILTERS, sort: filters.sort }));
  }, [filters.sort, setSearchParams]);

  const { total } = view.page;

  return (
    <>
      <FiltersBar filters={filters} facets={view.facets} onChange={updateFilters} onReset={resetFilters} />

      <p role="status" className={styles.summary}>
        {total} {total === 1 ? 'resultado' : 'resultados'}
      </p>

      {total === 0 ? (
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
            events={view.page.items}
            getHref={getEventHref}
            linkComponent={RouterLink}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
          <Pagination
            page={view.page.page}
            pageCount={view.page.pageCount}
            onPageChange={(page) => updateFilters({ page })}
          />
        </>
      )}
    </>
  );
}
