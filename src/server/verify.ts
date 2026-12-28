import { createFinder } from '@/lib/find-fragment';
import type { MeetingNotes } from '@/lib/notes';
import type { Extraction } from './extraction';

/**
 * Сверяет ответ модели с расшифровкой.
 *
 * Промпт просит модель ничего не выдумывать, но это просьба, а не гарантия.
 * Поэтому каждое имя и срок ищем в тексте обычным кодом: чего там нет, то не показываем.
 * Задачу без найденной цитаты оставляем, но помечаем: пропустить настоящую задачу хуже.
 */
export function verifyExtraction(extraction: Extraction, transcript: string): MeetingNotes {
  const find = createFinder(transcript);
  const isInTranscript = (words: string) => find(words) !== null;

  return {
    summary: extraction.summary.trim(),
    tasks: extraction.tasks.map((task) => ({
      title: capitalize(task.title.trim().replace(/\.$/, '')),
      assignees: unique(
        task.assignees
          .filter((assignee) => isInTranscript(assignee.mention))
          .map((assignee) => capitalize(assignee.name.trim())),
      ),
      deadline: task.deadline && isInTranscript(task.deadline) ? task.deadline.trim() : null,
      source: find(task.quote),
    })),
  };
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function unique(items: string[]): string[] {
  return [...new Set(items)];
}
