import styles from './skeleton.module.css';

type Props = {
  /** Ширина заголовка в процентах, если он нужен. */
  title?: number;
  /** Ширина каждой строки в процентах. */
  lines: number[];
};

/** Полоски на месте текста, который вот-вот появится. */
export function Skeleton({ title, lines }: Props) {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      {title && <div className={styles.title} style={{ width: `${title}%` }} />}
      {lines.map((width) => (
        <div key={width} className={styles.line} style={{ width: `${width}%` }} />
      ))}
    </div>
  );
}
