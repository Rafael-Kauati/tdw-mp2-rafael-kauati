import { useCallback, useMemo, useState } from 'react';
import {
  applyFilterPatch,
  computeFacets,
  DEFAULT_FILTERS,
  filterEvents,
  paginate,
  parseFilters,
  serializeFilters,
  sortEvents,
  todayInLisbon,
  type Event,
  type EventFilters,
  type Facets,
  type Page,
} from '../domain';

export const DEFAULT_EVENTS_PAGE_SIZE = 24;

/**
 * O que este hook precisa do router, sem importar nenhuma biblioteca de router: quem o usa passa o
 * URLSearchParams atual e uma função para o atualizar (React Router, Next.js ou outro servem-na
 * de formas diferentes, mas todas cabem nesta forma).
 */
export interface UseEventsSearchOptions {
  params: URLSearchParams;
  setParams: (params: URLSearchParams, options?: { replace?: boolean }) => void;
  /** Por omissão DEFAULT_EVENTS_PAGE_SIZE; cada ecrã pode escolher outro valor (ex.: um mapa). */
  pageSize?: number;
}

export interface EventsSearchResult {
  filters: EventFilters;
  facets: Facets;
  page: Page<Event>;
  updateFilters: (patch: Partial<EventFilters>) => void;
  /** Limpa pesquisa, filtros e data; mantém a ordenação (ordenar não é filtrar). */
  resetFilters: () => void;
}

/**
 * Liga o URL aos resultados: URL → parseFilters → filtrar/ordenar/paginar → resultado, e o
 * caminho inverso (updateFilters/resetFilters → serializeFilters → URL). É a parte reutilizável
 * de qualquer ecrã de pesquisa de eventos (a listagem de hoje, e amanhã um mapa ou um calendário),
 * por isso vive no módulo e não numa página.
 */
export function useEventsSearch(
  events: Event[],
  { params, setParams, pageSize = DEFAULT_EVENTS_PAGE_SIZE }: UseEventsSearchOptions,
): EventsSearchResult {
  // Objeto novo a cada parse: o useMemo mantém a mesma referência enquanto o URL não muda.
  const filters = useMemo(() => parseFilters(params), [params]);

  // Calculado uma única vez na montagem (o inicializador do useState só corre na primeira vez).
  const [today] = useState(todayInLisbon);

  // ~5700 eventos: filtrar + ordenar + facetas (medido: ~8 ms). Um re-render que não mude
  // events/filters/today (ex.: guardar um favorito) não refaz este cálculo.
  const view = useMemo(() => {
    const matches = sortEvents(filterEvents(events, filters, today), filters.sort, today);
    return {
      facets: computeFacets(events, filters, today),
      page: paginate(matches, filters.page, pageSize),
    };
  }, [events, filters, today, pageSize]);

  const updateFilters = useCallback(
    (patch: Partial<EventFilters>) => {
      const keys = Object.keys(patch);
      // Escrever na pesquisa substitui a entrada do histórico (senão "voltar" passaria letra a letra).
      const onlyQuery = keys.length === 1 && keys[0] === 'q';
      setParams(serializeFilters(applyFilterPatch(filters, patch)), { replace: onlyQuery });
    },
    [filters, setParams],
  );

  const resetFilters = useCallback(() => {
    setParams(serializeFilters({ ...DEFAULT_FILTERS, sort: filters.sort }));
  }, [filters.sort, setParams]);

  return { filters, facets: view.facets, page: view.page, updateFilters, resetFilters };
}
