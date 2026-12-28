import { useLocale } from '@/i18n/context';
import { canRetry, type ErrorCode } from '@/lib/errors';
import { Button } from './button';
import styles from './failure.module.css';
import { TRANSCRIPT_FORM_ID } from './transcript-form';

export function Failure({ code }: { code: ErrorCode }) {
  const { t } = useLocale();
  const { title, hint } = t.errors[code];

  return (
    <>
      <div role="alert">
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.hint}>
          {hint} {canRetry(code) && t.textIsSafe}
        </p>
      </div>
      {/* Отправляет ту же форму, поэтому пустой текст не уйдёт на сервер и отсюда. */}
      {canRetry(code) && (
        <div className={styles.retry}>
          <Button type="submit" form={TRANSCRIPT_FORM_ID}>
            {t.retry}
          </Button>
        </div>
      )}
    </>
  );
}
