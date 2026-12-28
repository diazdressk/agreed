import { describe, expect, it } from 'vitest';
import { formatNotes } from '@/lib/format-notes';
import { groupTasks } from '@/lib/group-tasks';
import type { Task } from '@/lib/notes';
import { splitBySource } from '@/lib/split-by-source';

const task = (fields: Partial<Task>): Task => ({
  title: 'Сделать',
  assignees: [],
  deadline: null,
  source: null,
  ...fields,
});

describe('groupTasks', () => {
  it('собирает задачи одного человека вместе, а ничьи ставит в конец', () => {
    const groups = groupTasks(
      [
        task({ title: 'Ничья' }),
        task({ title: 'Первая', assignees: ['Аня'] }),
        task({ title: 'Общая', assignees: ['Аня', 'Борис'] }),
        task({ title: 'Вторая', assignees: ['Аня'] }),
      ],
      'ru',
    );

    expect(groups.map((group) => [group.owner, group.tasks.map((t) => t.title)])).toEqual([
      ['Аня', ['Первая', 'Вторая']],
      ['Аня и Борис', ['Общая']],
      [null, ['Ничья']],
    ]);
  });
});

describe('splitBySource', () => {
  it('не теряет текст и помечает пересечения обеими задачами', () => {
    const text = 'абвгдежз';
    const segments = splitBySource(
      text,
      groupTasks(
        [
          task({ assignees: ['Аня'], source: { start: 1, end: 5 } }),
          task({ assignees: ['Борис'], source: { start: 3, end: 7 } }),
        ],
        'ru',
      ),
    );

    expect(segments.map((segment) => segment.text).join('')).toBe(text);
    expect(segments.map((segment) => [segment.text, segment.tasks])).toEqual([
      ['а', []],
      ['бв', [0]],
      ['гд', [0, 1]],
      ['еж', [1]],
      ['з', []],
    ]);
  });
});

describe('formatNotes', () => {
  it('готовит текст для отправки', () => {
    const text = formatNotes(
      {
        summary: 'Выпускаем в пятницу.',
        tasks: [
          task({ title: 'Подготовить макет', assignees: ['Аня'], deadline: 'к среде' }),
          task({ title: 'CRM настроить' }),
        ],
      },
      'ru',
    );

    expect(text).toBe(
      [
        'Резюме встречи',
        'Выпускаем в пятницу.',
        '',
        'Задачи',
        'Аня — подготовить макет (срок: к среде).',
        'Без ответственного — CRM настроить.',
      ].join('\n'),
    );
  });

  it('прямо говорит, что задач не было', () => {
    expect(formatNotes({ summary: 'Поделились итогами.', tasks: [] }, 'ru')).toContain(
      'На встрече задачи не обсуждали.',
    );
  });

  it('переводит подписи на английский', () => {
    const text = formatNotes(
      {
        summary: 'We ship on Friday.',
        tasks: [
          task({ title: 'Prepare the mockup', assignees: ['Ann', 'Ben'], deadline: 'by Monday' }),
          task({ title: 'Fix the header' }),
        ],
      },
      'en',
    );

    expect(text).toBe(
      [
        'Meeting summary',
        'We ship on Friday.',
        '',
        'Tasks',
        'Ann and Ben — prepare the mockup (due: by Monday).',
        'No owner — fix the header.',
      ].join('\n'),
    );
  });
});
