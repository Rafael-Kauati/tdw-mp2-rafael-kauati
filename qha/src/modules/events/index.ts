/** API pública do módulo de eventos. O resto da app (e o projeto maior) importa só daqui. */
export * from './domain';
export { createHttpEventsRepository } from './data/eventsRepository';
export type { EventsRepository } from './data/eventsRepository';
export { EventsRepositoryProvider } from './data/EventsRepositoryProvider';
export { useEventsFeed, useEvent, eventsFeedQueryOptions, eventsKeys } from './data/queries';
export {
  describeEventsError,
  EventsHttpError,
  EventsNetworkError,
  isRetryableEventsError,
} from './data/errors';
export type { EventsErrorMessage } from './data/errors';
export { EventDetail } from './components/EventDetail';
export { formatEventDates, formatPrice } from './components/format';
export { EventCard } from './components/EventCard';
export { EventList } from './components/EventList';
export { EventListSkeleton } from './components/EventListSkeleton';
export { FiltersBar } from './components/FiltersBar';
export { Pagination } from './components/Pagination';
export type { EventLinkComponent, EventLinkProps } from './components/types';
export { FavoriteButton } from './components/FavoriteButton';
export { createFavoritesStore, FAVORITES_STORAGE_KEY } from './store/favoritesStore';
export type { FavoritesState, FavoritesStore } from './store/favoritesStore';
export {
  favoritesStore,
  useFavoriteEntries,
  useFavoritesCrossTabSync,
  useIsFavorite,
  useRemoveFavorites,
  useToggleFavorite,
} from './store/useFavorites';
export type { FavoritesRepository } from './data/favoritesRepository';
export {
  DEFAULT_EVENTS_PAGE_SIZE,
  useEventsSearch,
} from './react/useEventsSearch';
export type { EventsSearchResult, UseEventsSearchOptions } from './react/useEventsSearch';
