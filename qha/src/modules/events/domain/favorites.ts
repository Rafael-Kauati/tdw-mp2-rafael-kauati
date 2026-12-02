import type { Event } from './types';

/** Um favorito guarda só o id e quando foi guardado; os dados do evento vêm sempre da API. */
export interface FavoriteEntry {
  id: string;
  /** Instante (ms desde 1970) em que foi guardado. */
  addedAt: number;
}

export function isFavorite(entries: readonly FavoriteEntry[], id: string): boolean {
  return entries.some((entry) => entry.id === id);
}

/** Acrescenta o favorito se não existir, remove-o se já existir. `now` é injetável para os testes. */
export function toggleFavorite(entries: readonly FavoriteEntry[], id: string, now: number): FavoriteEntry[] {
  return isFavorite(entries, id)
    ? entries.filter((entry) => entry.id !== id)
    : [...entries, { id, addedAt: now }];
}

/**
 * O localStorage é input externo: pode estar vazio, corrompido, editado à mão ou vir de
 * uma versão antiga da app. Só se aceita o que tem a forma certa; duplicados contam uma vez.
 */
export function sanitizeFavorites(value: unknown): FavoriteEntry[] {
  if (!Array.isArray(value)) return [];

  const seen = new Set<string>();
  const result: FavoriteEntry[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const { id, addedAt } = item as { id?: unknown; addedAt?: unknown };
    if (typeof id !== 'string' || id === '' || seen.has(id)) continue;
    if (typeof addedAt !== 'number' || !Number.isFinite(addedAt) || addedAt < 0) continue;
    seen.add(id);
    result.push({ id, addedAt });
  }
  return result;
}

/**
 * Junta os favoritos guardados com os eventos atuais da API, do mais recente para o mais antigo.
 * `missingIds`: favoritos cujo evento já não existe no ficheiro (terminou ou saiu da agenda).
 */
export function resolveFavorites(
  entries: readonly FavoriteEntry[],
  events: readonly Event[],
): { events: Event[]; missingIds: string[] } {
  const byId = new Map(events.map((event) => [event.id, event] as const));
  const newestFirst = [...entries].sort((a, b) => b.addedAt - a.addedAt);

  const found: Event[] = [];
  const missingIds: string[] = [];
  for (const entry of newestFirst) {
    const event = byId.get(entry.id);
    if (event) found.push(event);
    else missingIds.push(entry.id);
  }
  return { events: found, missingIds };
}

/** Ids guardados no browser que ainda não existem na conta (para juntar no primeiro login, sem duplicados). */
export function idsToMerge(local: readonly FavoriteEntry[], remote: readonly FavoriteEntry[]): string[] {
  const known = new Set(remote.map((entry) => entry.id));
  return local.map((entry) => entry.id).filter((id) => !known.has(id));
}
