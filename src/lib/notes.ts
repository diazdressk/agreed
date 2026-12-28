/** Контракт между клиентом и сервером: что отправляем и что получаем. */

/** Примерно два часа разговора. */
export const MAX_TRANSCRIPT_LENGTH = 100_000;

/** Позиции фрагмента в исходном тексте: text.slice(start, end). */
export type TextRange = { start: number; end: number };

export type Task = {
  title: string;
  /** Пустой массив, если ответственного на встрече не назвали. */
  assignees: string[];
  /** Срок теми же словами, что прозвучали на встрече, или null. */
  deadline: string | null;
  /** Место в расшифровке, откуда взята задача, или null, если его не удалось найти. */
  source: TextRange | null;
};

export type MeetingNotes = {
  summary: string;
  tasks: Task[];
};
