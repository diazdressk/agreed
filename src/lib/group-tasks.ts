import type { Locale } from '@/i18n';
import type { Task } from './notes';

export type IndexedTask = Task & { index: number };

export type TaskGroup = {
  /** «Аня», «Тимур и Лена» или null, если ответственного не назвали. */
  owner: string | null;
  /** Цвет маркера: им подсвечены и имя, и место в тексте. */
  color: string;
  tasks: IndexedTask[];
};

const MARKERS = 6;
const NO_OWNER_COLOR = 'var(--marker-none)';

/** Собирает задачи по ответственным. Задачи без ответственного идут в конце. */
export function groupTasks(tasks: Task[], locale: Locale): TaskGroup[] {
  // «Аня и Борис» по-русски, «Ann and Ben» по-английски.
  const names = new Intl.ListFormat(locale);
  const groups = new Map<string, TaskGroup>();
  const unassigned: IndexedTask[] = [];

  for (const [index, task] of tasks.entries()) {
    const owner = names.format(task.assignees);

    if (!owner) {
      unassigned.push({ ...task, index });
      continue;
    }

    let group = groups.get(owner);
    if (!group) {
      group = { owner, color: `var(--marker-${(groups.size % MARKERS) + 1})`, tasks: [] };
      groups.set(owner, group);
    }
    group.tasks.push({ ...task, index });
  }

  const result = [...groups.values()];
  if (unassigned.length > 0) {
    result.push({ owner: null, color: NO_OWNER_COLOR, tasks: unassigned });
  }
  return result;
}
