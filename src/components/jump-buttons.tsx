import { useEffect, useState } from 'react';
import { useLocale } from '@/i18n/context';
import { scrollToTop } from '@/lib/scroll-to';
import { Arrow } from './arrow';
import { Button } from './button';
import styles from './jump-buttons.module.css';

const SHOW_AFTER_PX = 400;

type Props = { leftTask: number | null; onShowTask: (task: number) => void };

/** «Наверх» и «К задаче». На широком экране итоги и текст прокручиваются отдельно, «Наверх» возвращает оба. */
export function JumpButtons({ leftTask, onShowTask }: Props) {
  const { t } = useLocale();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const check = () =>
      setIsVisible(
        window.scrollY > SHOW_AFTER_PX ||
          [...document.querySelectorAll('[data-scroll]')].some(
            (element) => element.scrollTop > SHOW_AFTER_PX,
          ),
      );
    // capture: прокрутка внутри блока не всплывает, иначе её не услышать.
    const options = { capture: true, passive: true };
    document.addEventListener('scroll', check, options);
    return () => document.removeEventListener('scroll', check, options);
  }, []);

  if (!isVisible) return null;

  return (
    <div className={styles.bar}>
      {leftTask !== null && (
        <div className={styles.toTask}>
          <Button onClick={() => onShowTask(leftTask)}>{t.toTask}</Button>
        </div>
      )}
      <Button title={t.toTop} aria-label={t.toTop} onClick={scrollToTop}>
        <Arrow className={styles.up} />
      </Button>
    </div>
  );
}
