import { useEffect, useState } from 'react';
import { useLocale } from '@/i18n/context';
import { Button } from './button';
import styles from './progress.module.css';

const LONG_WAIT_MS = 12_000;

export function Progress({ onCancel }: { onCancel: () => void }) {
  const { t } = useLocale();
  const [isLong, setIsLong] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLong(true), LONG_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <div role="status">
        <h1 className={styles.title}>{t.loading}</h1>
        <p className={styles.hint}>{isLong ? t.loadingLong : t.loadingHint}</p>
      </div>
      <Button look="secondary" onClick={onCancel}>
        {t.cancel}
      </Button>
    </>
  );
}
