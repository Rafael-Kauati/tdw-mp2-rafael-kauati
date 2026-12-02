import { createBrowserRouter, Navigate } from 'react-router';
import { RequireAuth } from './components/RequireAuth';
import { AppLayout } from './layout/AppLayout';
import { EntrarPage } from './pages/EntrarPage';
import { EventoDetalhePage } from './pages/EventoDetalhePage';
import { EventosPage } from './pages/EventosPage';
import { FavoritosPage } from './pages/FavoritosPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteErrorPage } from './pages/RouteErrorPage';
import { SobrePage } from './pages/SobrePage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to="/eventos" replace /> },
      { path: 'eventos', element: <EventosPage /> },
      { path: 'eventos/:id', element: <EventoDetalhePage /> },
      { path: 'entrar', element: <EntrarPage /> },
      // Rota sem caminho: só agrupa as páginas que exigem sessão.
      { element: <RequireAuth />, children: [{ path: 'favoritos', element: <FavoritosPage /> }] },
      { path: 'sobre', element: <SobrePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
