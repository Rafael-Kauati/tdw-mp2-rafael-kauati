import { cx } from '../../ui';
import styles from './FavoriteButton.module.css';

interface FavoriteButtonProps {
  /** Título do evento: faz parte do nome acessível, para um leitor de ecrã distinguir os botões. */
  title: string;
  pressed: boolean;
  onToggle: () => void;
}

/** Botão de coração. Nome fixo + aria-pressed: o leitor de ecrã anuncia "ativado/desativado". */
export function FavoriteButton({ title, pressed, onToggle }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      className={cx(styles.button, pressed && styles.pressed)}
      aria-pressed={pressed}
      aria-label={`Guardar nos favoritos: ${title}`}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <path
          d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"
          fill={pressed ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
