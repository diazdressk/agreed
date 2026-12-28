import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import type { MeetingNotes } from './notes';

export type SavedMeeting = {
  /** Текст на экране новой встречи. */
  draft: string;
  /** Правки разобранного текста, null — правок нет. */
  edited: string | null;
  /** Последний удачный разбор. Хранится, пока его не заменит следующий. */
  result: { transcript: string; notes: MeetingNotes } | null;
};

const KEY = 'meeting';
const EMPTY: SavedMeeting = { draft: '', edited: null, result: null };

/**
 * Сервер не знает, что сохранено в браузере, и всегда присылает начальный экран.
 * Этот скрипт срабатывает до первой отрисовки и отмечает, что будет восстановлено,
 * а CSS по отметке прячет лишнее. Иначе после обновления страницы начальный экран мелькал бы.
 */
export const RESTORE_SCRIPT = `try {
  const { draft, result } = JSON.parse(sessionStorage.getItem('${KEY}'));
  if (result && location.hash) document.body.dataset.restoring = 'notes';
  else if (draft) document.body.dataset.restoring = 'draft';
} catch {}`;

/**
 * Помнит текст и итоги, если страницу обновили.
 * Хранилище живёт вместе с вкладкой: встречи бывают личными, и надолго в браузере они не остаются.
 */
export function useSavedMeeting() {
  const [meeting, setMeeting] = useState(EMPTY);

  // Сервер о сохранённом не знает, поэтому достаём его уже в браузере, до первой отрисовки.
  useLayoutEffect(() => {
    const saved = read();
    if (saved) setMeeting(saved);
    delete document.body.dataset.restoring;
  }, []);

  useEffect(() => {
    if (meeting !== EMPTY) write(meeting);
  }, [meeting]);

  const update = useCallback(
    (changes: Partial<SavedMeeting>) => setMeeting((current) => ({ ...current, ...changes })),
    [],
  );

  return [meeting, update] as const;
}

/** Хранилище бывает запрещено или переполнено. Тогда просто работаем без него. */
function read(): SavedMeeting | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

function write(meeting: SavedMeeting) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(meeting));
  } catch {}
}
