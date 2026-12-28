import { type FormEvent, type KeyboardEvent, useId, useRef, useState } from 'react';
import type { Texts } from '@/i18n';
import { useLocale } from '@/i18n/context';
import { EXAMPLES } from '@/lib/examples';
import { MAX_TRANSCRIPT_LENGTH } from '@/lib/notes';
import { Button } from './button';
import { SheetHeader } from './sheet-header';
import styles from './transcript-form.module.css';

/** По этому id форму отправляет и кнопка «Повторить», которая стоит в другой части экрана. */
export const TRANSCRIPT_FORM_ID = 'transcript-form';

type Props = {
  text: string;
  /** Текст отличается от того, по которому сделаны итоги. */
  isChanged: boolean;
  onChange: (text: string) => void;
  onSubmit: () => void;
  /** Бросить правку разобранной встречи. null, если вводят новую. */
  onCancelEdit: (() => void) | null;
};

export function TranscriptForm({ text, isChanged, onChange, onSubmit, onCancelEdit }: Props) {
  const isEdit = onCancelEdit !== null;
  const { locale, t } = useLocale();
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [cleared, setCleared] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  // Пустое поле — ещё не ошибка: говорим о нём только после попытки отправить.
  const problem = findProblem(text, t);
  const canSubmit = !isEdit || isChanged;
  const status = !isEdit ? t.privacy : isChanged ? t.changed : t.unchanged;
  const visibleProblem = wasSubmitted || text.length > MAX_TRANSCRIPT_LENGTH ? problem : null;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSubmit) return;
    if (problem) {
      setWasSubmitted(true);
      field.current?.focus();
      return;
    }
    onSubmit();
  }

  /** Спрашивать «вы уверены?» не нужно: стёртое можно вернуть. */
  function clear() {
    setCleared(text);
    setWasSubmitted(false);
    onChange('');
  }

  function submitOnCtrlEnter(event: KeyboardEvent) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) submit();
  }

  return (
    <form id={TRANSCRIPT_FORM_ID} className={styles.form} onSubmit={submit} noValidate>
      <SheetHeader title={<label htmlFor={id}>{t.transcript}</label>}>
        {!isEdit && text !== '' && (
          <Button look="link" onClick={clear}>
            {t.clear}
          </Button>
        )}
        {!isEdit && text === '' && cleared !== '' && (
          <Button look="link" onClick={() => onChange(cleared)}>
            {t.restore}
          </Button>
        )}
        {onCancelEdit && (
          <Button look="link" onClick={onCancelEdit}>
            {t.cancel}
          </Button>
        )}
      </SheetHeader>
      <textarea
        ref={field}
        data-scroll
        id={id}
        className={styles.field}
        value={text}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={submitOnCtrlEnter}
        placeholder={t.placeholder}
        aria-invalid={visibleProblem !== null}
        aria-describedby={`${id}-problem`}
      />

      {!isEdit && text === '' && (
        <div className={styles.examples}>
          <h2 className={styles.examplesTitle}>{t.examples}</h2>
          <ul>
            {EXAMPLES[locale].map(({ name, about, text }) => (
              <li key={name}>
                <button type="button" className={styles.example} onClick={() => onChange(text)}>
                  <span className={styles.exampleName}>{name}</span>
                  <span className={styles.exampleAbout}>{about}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.footer}>
        <div id={`${id}-problem`} role="alert" className={styles.problem} hidden={!visibleProblem}>
          {visibleProblem}
        </div>

        {!visibleProblem && <p className={styles.status}>{status}</p>}
        <div className={styles.actions}>
          <Button type="submit" disabled={!canSubmit}>
            {isEdit ? t.submitAgain : t.submit}
          </Button>
          {canSubmit && <span className={styles.shortcut}>{t.shortcut}</span>}
        </div>
      </div>
    </form>
  );
}

function findProblem(text: string, t: Texts): string | null {
  if (!text.trim()) return t.emptyText;
  if (text.length > MAX_TRANSCRIPT_LENGTH) return t.tooLong(text.length, MAX_TRANSCRIPT_LENGTH);
  return null;
}
