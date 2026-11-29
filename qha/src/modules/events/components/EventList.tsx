import type { Event } from '../domain';
import { EventCard } from './EventCard';
import type { EventLinkComponent } from './types';
import styles from './EventList.module.css';

interface EventListProps {
  events: Event[];
  getHref: (event: Event) => string;
  linkComponent?: EventLinkComponent;
  /** Se `onToggleFavorite` não for passado, os cartões não mostram o botão de favorito. */
  favoriteIds?: ReadonlySet<string>;
  onToggleFavorite?: (id: string) => void;
}

export function EventList({ events, getHref, linkComponent, favoriteIds, onToggleFavorite }: EventListProps) {
  return (
    <ul className={styles.list}>
      {events.map((event) => (
        <li key={event.id}>
          <EventCard
            event={event}
            href={getHref(event)}
            linkComponent={linkComponent}
            isFavorite={favoriteIds?.has(event.id) ?? false}
            onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(event.id) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
