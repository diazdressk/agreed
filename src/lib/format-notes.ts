import { type Locale, TEXTS } from '@/i18n';
import { groupTasks } from './group-tasks';
import type { MeetingNotes } from './notes';

/** Итоги обычным текстом, чтобы отправить в чат или письмо. */
export function formatNotes({ summary, tasks }: MeetingNotes, locale: Locale): string {
  const t = TEXTS[locale];
  const lines = groupTasks(tasks, locale).flatMap((group) =>
    group.tasks.map((task) => {
      const title = lowercaseFirst(task.title);
      const deadline = task.deadline ? ` (${t.deadline.toLowerCase()}: ${task.deadline})` : '';
      return `${group.owner ?? t.noOwner} — ${title}${deadline}.`;
    }),
  );

  return [t.summary, summary, '', t.tasks, ...(lines.length > 0 ? lines : [t.noTasks])].join('\n');
}

/** «Подготовить» → «подготовить», но «CRM» остаётся «CRM». */
function lowercaseFirst(text: string): string {
  const second = text.charAt(1);
  const isAbbreviation = second !== second.toLowerCase();
  return isAbbreviation ? text : text.charAt(0).toLowerCase() + text.slice(1);
}
