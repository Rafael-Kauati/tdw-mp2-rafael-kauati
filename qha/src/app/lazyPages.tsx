import { lazy } from 'react';

/*
 * Code splitting por página: cada uma só é descarregada quando a rota é visitada, o que reduz
 * o JavaScript inicial (medido: 473 kB antes desta mudança). As páginas continuam a exportar
 * `export function NomePage()` (export nomeado, não default) para não alterar nada nelas nem
 * nos sítios que as importam diretamente (ex.: nenhum, hoje só o router as usa); o adaptador
 * de default fica só aqui.
 * RouteErrorPage e NotFoundPage ficam FORA do lazy: são pequenas e têm de estar disponíveis mesmo
 * que o carregamento de outro chunk falhe (ex.: sem rede a meio da navegação).
 */
export const EventosPage = lazy(() => import('./pages/EventosPage').then((m) => ({ default: m.EventosPage })));
export const EventoDetalhePage = lazy(() =>
  import('./pages/EventoDetalhePage').then((m) => ({ default: m.EventoDetalhePage })),
);
export const FavoritosPage = lazy(() => import('./pages/FavoritosPage').then((m) => ({ default: m.FavoritosPage })));
export const EntrarPage = lazy(() => import('./pages/EntrarPage').then((m) => ({ default: m.EntrarPage })));
export const SobrePage = lazy(() => import('./pages/SobrePage').then((m) => ({ default: m.SobrePage })));
export const ContaPage = lazy(() => import('./pages/ContaPage').then((m) => ({ default: m.ContaPage })));
export const ContaPasswordPage = lazy(() =>
  import('./pages/ContaPasswordPage').then((m) => ({ default: m.ContaPasswordPage })),
);
