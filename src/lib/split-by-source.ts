import type { TaskGroup } from './group-tasks';

export type Segment = {
  start: number;
  text: string;
  /** Номера задач, которые взяты из этого куска. Пусто — обычный текст. */
  tasks: number[];
  color: string | null;
};

/**
 * Режет расшифровку на куски, чтобы подсветить места, откуда взяты задачи.
 * Две задачи могут ссылаться на один фрагмент или пересекаться, поэтому режем по всем границам.
 */
export function splitBySource(text: string, groups: TaskGroup[]): Segment[] {
  const sources = groups.flatMap(({ color, tasks }) =>
    tasks.flatMap(({ index, source }) => (source ? [{ ...source, index, color }] : [])),
  );

  const bounds = new Set([0, text.length]);
  for (const { start, end } of sources) bounds.add(start).add(end);
  const sorted = [...bounds].sort((a, b) => a - b);

  return sorted.slice(0, -1).map((start, i) => {
    const end = sorted[i + 1] as number;
    const covering = sources.filter((source) => source.start <= start && source.end >= end);
    return {
      start,
      text: text.slice(start, end),
      tasks: covering.map((source) => source.index),
      color: covering[0]?.color ?? null,
    };
  });
}
