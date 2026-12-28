import { useMemo } from 'react';
import { useLocale } from '@/i18n/context';
import type { TaskGroup } from '@/lib/group-tasks';
import { taskId } from '@/lib/scroll-to';
import { splitBySource } from '@/lib/split-by-source';
import { Button } from './button';
import { Marker } from './marker';
import { SheetHeader } from './sheet-header';
import styles from './transcript-view.module.css';

type Props = {
  text: string;
  groups: TaskGroup[];
  activeTask: number | null;
  onEdit: () => void;
  onShowTask: (task: number) => void;
};

/** Расшифровка, в которой подсвечены места, откуда взяты задачи. */
export function TranscriptView({ text, groups, activeTask, onEdit, onShowTask }: Props) {
  const { t } = useLocale();
  const segments = useMemo(() => splitBySource(text, groups), [text, groups]);

  return (
    <>
      <SheetHeader title={<h2>{t.transcript}</h2>}>
        <Button look="link" onClick={onEdit}>
          {t.editText}
        </Button>
      </SheetHeader>

      <div className={styles.text} data-scroll data-has-active={activeTask !== null || undefined}>
        {segments.map(({ start, text, tasks, color }) => {
          const [firstTask] = tasks;
          if (firstTask === undefined || !color) return <span key={start}>{text}</span>;

          return (
            <a
              key={start}
              href={`#${taskId(firstTask)}`}
              className={styles.source}
              data-source={tasks.join(' ')}
              data-active={(activeTask !== null && tasks.includes(activeTask)) || undefined}
              title={t.showTask}
              onClick={(event) => {
                event.preventDefault();
                onShowTask(firstTask);
              }}
            >
              <Marker color={color}>{text}</Marker>
            </a>
          );
        })}
      </div>
    </>
  );
}
