import { useEffect, useRef } from 'react';
import { useLocale } from '@/i18n/context';
import type { IndexedTask, TaskGroup } from '@/lib/group-tasks';
import type { MeetingNotes } from '@/lib/notes';
import { taskId } from '@/lib/scroll-to';
import { Arrow } from './arrow';
import { Button } from './button';
import { CopyButton } from './copy-button';
import { Marker } from './marker';
import styles from './notes.module.css';

type Props = {
  notes: MeetingNotes;
  groups: TaskGroup[];
  transcript: string;
  onActivate: (task: number | null) => void;
  /** null, пока текст правят: показать в нём место из прежней версии нельзя. */
  onShowSource: ((task: number) => void) | null;
  onStartOver: () => void;
};

export function Notes({ notes, groups, transcript, onActivate, onShowSource, onStartOver }: Props) {
  const { t } = useLocale();
  const heading = useRef<HTMLHeadingElement>(null);

  // Кнопка запуска исчезла, поэтому переводим фокус на результат: его сразу прочитает скринридер.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <section>
        <h1 ref={heading} tabIndex={-1} className={styles.heading}>
          {t.summary}
        </h1>
        <p className={styles.summary}>{notes.summary}</p>
        <div className={styles.actions}>
          <CopyButton notes={notes} />
          <Button look="link" onClick={onStartOver}>
            {t.startOver}
          </Button>
        </div>
      </section>

      <section className={styles.tasks}>
        <h2 className={styles.heading}>
          {t.tasks}
          {notes.tasks.length > 0 && <span className={styles.count}> {notes.tasks.length}</span>}
        </h2>

        {groups.length === 0 && (
          <p className={styles.empty}>
            {t.noTasks} {t.noTasksHint}
          </p>
        )}

        {groups.map((group) => (
          <div key={group.owner} className={styles.group}>
            <h3 className={styles.owner}>
              <Marker color={group.color}>{group.owner ?? t.noOwner}</Marker>
            </h3>
            <ul className={styles.list}>
              {group.tasks.map((task) => (
                <TaskItem
                  key={task.index}
                  task={task}
                  transcript={transcript}
                  onActivate={onActivate}
                  onShowSource={onShowSource}
                />
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}

type TaskItemProps = Pick<Props, 'transcript' | 'onActivate' | 'onShowSource'> & {
  task: IndexedTask;
};

function TaskItem({ task, transcript, onActivate, onShowSource }: TaskItemProps) {
  const { t } = useLocale();
  const { index, title, deadline, source } = task;
  const quote = source && t.quote(transcript.slice(source.start, source.end).trim());

  return (
    <li
      id={taskId(index)}
      onMouseEnter={() => source && onActivate(index)}
      onMouseLeave={() => onActivate(null)}
    >
      <p className={styles.title}>{title}</p>
      {deadline && (
        <p className={styles.deadline}>
          {t.deadline}: <b>{deadline}</b>
        </p>
      )}

      {!quote && <p className={styles.unverified}>{t.noQuote}</p>}
      {quote && !onShowSource && (
        <p className={styles.quote}>
          <span className={styles.quoteText}>{quote}</span>
        </p>
      )}
      {quote && onShowSource && (
        <button
          type="button"
          className={styles.quote}
          title={t.showSource}
          onFocus={() => onActivate(index)}
          onBlur={() => onActivate(null)}
          onClick={() => onShowSource(index)}
        >
          <span className={styles.quoteText}>{quote}</span>
          <Arrow className={styles.arrow} />
        </button>
      )}
    </li>
  );
}
