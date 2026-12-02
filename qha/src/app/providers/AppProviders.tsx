import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { AuthProvider } from '../../modules/auth';
import {
  createHttpEventsRepository,
  EventsRepositoryProvider,
  useFavoritesCrossTabSync,
} from '../../modules/events';
import { eventsUrl } from '../config';
import { authRepository } from '../infra/firebase';

// Criados fora do componente: têm de ser os mesmos entre renders.
const queryClient = new QueryClient();
const eventsRepository = createHttpEventsRepository(eventsUrl);

export function AppProviders({ children }: { children: ReactNode }) {
  useFavoritesCrossTabSync();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider repository={authRepository}>
        <EventsRepositoryProvider repository={eventsRepository}>{children}</EventsRepositoryProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
