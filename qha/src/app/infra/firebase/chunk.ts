/** Divide uma lista em lotes de no máximo `size` itens (o Firestore limita as operações por lote). */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError('O tamanho do lote tem de ser um inteiro ≥ 1.');
  }
  const batches: T[][] = [];
  for (let start = 0; start < items.length; start += size) {
    batches.push(items.slice(start, start + size));
  }
  return batches;
}
