import { useLocale } from '@/i18n/context';
import styles from './intro.module.css';
import { Marker } from './marker';

const COLORS = ['var(--marker-1)', 'var(--marker-2)'];

export function Intro() {
  const { t } = useLocale();
  const { label, lines, tasks } = t.demo;

  return (
    <>
      <h1 className={styles.title}>{t.headline}</h1>
      <p className={styles.lead}>{t.lead}</p>

      <figure className={styles.demo} aria-label={label}>
        <div className={styles.talk}>
          {lines.map(({ speaker, said }) => {
            const task = tasks.findIndex(({ owner }) => owner === speaker);
            return (
              <p key={speaker}>
                {speaker}: {task < 0 ? said : <Marker color={COLORS[task]}>{said}</Marker>}
              </p>
            );
          })}
        </div>
        <ul className={styles.tasks}>
          {tasks.map(({ owner, title, deadline }, index) => (
            <li key={owner}>
              <b>
                <Marker color={COLORS[index]}>{owner}</Marker>
              </b>
              <span>
                {title}
                {deadline && <span className={styles.deadline}>, {deadline}</span>}
              </span>
            </li>
          ))}
        </ul>
      </figure>
    </>
  );
}
