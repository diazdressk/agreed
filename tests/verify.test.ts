import { describe, expect, it } from 'vitest';
import type { Extraction } from '@/server/extraction';
import { verifyExtraction } from '@/server/verify';

const transcript =
  'Договорились выпустить первую версию в пятницу. Аня подготовит макет, Борис проверит форму.';

function verifyTask(task: Partial<Extraction['tasks'][number]>) {
  const { tasks } = verifyExtraction(
    {
      summary: 'Команда выпустит первую версию в пятницу.',
      tasks: [
        {
          quote: 'Аня подготовит макет',
          title: 'подготовить макет.',
          assignees: [{ name: 'Аня', mention: 'Аня' }],
          deadline: null,
          ...task,
        },
      ],
    },
    transcript,
  );
  return tasks[0];
}

describe('verifyExtraction', () => {
  it('оставляет то, что есть в расшифровке', () => {
    const task = verifyTask({});

    expect(task).toMatchObject({ title: 'Подготовить макет', assignees: ['Аня'], deadline: null });
    expect(transcript.slice(task?.source?.start, task?.source?.end)).toBe('Аня подготовит макет');
  });

  it('убирает ответственного, которого не называли', () => {
    expect(verifyTask({ assignees: [{ name: 'Виктор', mention: 'Виктор' }] })?.assignees).toEqual(
      [],
    );
  });

  it('убирает срок, которого нет в тексте', () => {
    expect(verifyTask({ deadline: 'до вторника' })?.deadline).toBeNull();
  });

  it('не прячет задачу, если цитату не удалось найти', () => {
    expect(verifyTask({ quote: 'Аня нарисует логотип' })).toMatchObject({
      title: 'Подготовить макет',
      source: null,
    });
  });
});
