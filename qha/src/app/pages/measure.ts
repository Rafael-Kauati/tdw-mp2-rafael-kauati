/**
 * Medições TEMPORÁRIAS para o desenvolvimento. Só fazem algo quando a app é construída com
 * VITE_MEASURE=1; sem a variável, `timed` limita-se a executar a função e `count` não faz nada.
 * Depois de medir, podes apagar este ficheiro e as chamadas em EventosPage.
 */
const ENABLED = import.meta.env.VITE_MEASURE === '1';

/** Executa `run` e, se ativo, escreve na consola quanto demorou. */
export function timed<T>(label: string, run: () => T): T {
  if (!ENABLED) return run();
  const start = performance.now();
  const result = run();
  console.log(`[medir] ${label}: ${(performance.now() - start).toFixed(1)} ms`);
  return result;
}

/** Conta quantas vezes algo aconteceu (a consola mostra "etiqueta: N"). */
export function count(label: string): void {
  if (ENABLED) console.count(`[medir] ${label}`);
}

/** Regista um instante, para ver o intervalo entre dois eventos. */
export function mark(label: string): void {
  if (ENABLED) console.log(`[medir] ${label} @ ${performance.now().toFixed(0)} ms`);
}