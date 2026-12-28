import { useLocale } from '@/i18n/context';
import { SheetHeader } from './sheet-header';
import styles from './transcript-view.module.css';

/** Анимируем только начало текста: перерисовывать длинную расшифровку целиком дорого. */
const ANIMATED_LENGTH = 1200;

/** Расшифровка, пока ждём ответ: маркер бежит по словам. */
export function TranscriptReading({ text }: { text: string }) {
  const { t } = useLocale();

  return (
    <>
      <SheetHeader title={<h2>{t.transcript}</h2>} />
      <div className={styles.text}>
        <span className={styles.reading}>{text.slice(0, ANIMATED_LENGTH)}</span>
        {text.slice(ANIMATED_LENGTH)}
      </div>
    </>
  );
}
