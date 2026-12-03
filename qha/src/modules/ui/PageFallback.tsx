import { Skeleton } from './Skeleton';
import styles from './PageFallback.module.css';

/**
 * Preenchimento do Suspense enquanto o código de uma página (React.lazy) ainda está a ser
 * descarregado. É diferente do esqueleto de CADA página (EventListSkeleton, etc.), que é para
 * quando o CÓDIGO já chegou mas os DADOS ainda não: diz respeito ao carregamento do chunk JS,
 * normalmente breve numa rede normal, por isso fica propositadamente simples.
 */
export function PageFallback() {
  return (
    <div className={styles.box} aria-busy="true" aria-label="A carregar página">
      <Skeleton height="2rem" width="12rem" />
      <Skeleton height="1rem" width="70%" />
      <Skeleton height="1rem" width="40%" />
    </div>
  );
}
