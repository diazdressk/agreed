import type { CSSProperties, ReactNode } from 'react';
import styles from './marker.module.css';

type Props = { color: string | undefined; children: ReactNode };

/** Слово или фраза под цветным маркером. */
export function Marker({ color, children }: Props) {
  return (
    <mark className={styles.marker} style={{ '--color': color } as CSSProperties}>
      {children}
    </mark>
  );
}
