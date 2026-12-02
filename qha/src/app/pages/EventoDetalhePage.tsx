import { Link, useLocation, useParams } from 'react-router';
import { EventDetail, useEvent } from '../../modules/events';
import { EmptyState, Skeleton } from '../../modules/ui';
import { QueryState } from '../components/QueryState';
import { useIsFavorite, useToggleFavorite } from '../favorites/useFavorites';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { backLabel, readBackTo } from '../navigation';
import styles from './EventoDetalhePage.module.css';

function DetalheSkeleton() {
  return (
    <div className={styles.skeleton} aria-busy="true" aria-label="A carregar evento">
      <Skeleton width="6rem" height="1.4rem" />
      <Skeleton height="2.5rem" />
      <Skeleton width="60%" height="1.5rem" />
      <Skeleton height="8rem" />
    </div>
  );
}

export function EventoDetalhePage() {
  const { id } = useParams();
  const location = useLocation();
  const isFavorite = useIsFavorite(id ?? '');
  const toggleFavorite = useToggleFavorite();
  const backTo = readBackTo(location.state);
  const query = useEvent(id);
  useDocumentTitle(query.data?.title ?? 'Evento');

  return (
    <div>
      {/* Volta à lista ou aos favoritos tal como estavam, se se veio de lá. */}
      <Link to={backTo} className={styles.back}>
        ← {backLabel(backTo)}
      </Link>

      <QueryState query={query} skeleton={<DetalheSkeleton />}>
        {(event) =>
          // `null` = a lista carregou mas este id não existe.
          event === null ? (
            <EmptyState
              title="Evento não encontrado"
              description="Este evento pode já não existir ou o link estar incorreto."
              action={<Link to="/eventos">Ver todos os eventos</Link>}
            />
          ) : (
            <EventDetail event={event} isFavorite={isFavorite} onToggleFavorite={() => toggleFavorite(event.id)} />
          )
        }
      </QueryState>
    </div>
  );
}
