import type { ReactNode } from 'react';
import styles from './sheet-header.module.css';

/** Одинаковая шапка листа во всех состояниях, чтобы текст не прыгал при переходах. */
export function SheetHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.title}>{title}</div>
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
