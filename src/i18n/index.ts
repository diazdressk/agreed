import { en } from './en';
import { ru } from './ru';

/** Русский задаёт набор текстов: если в английском чего-то не хватает, проект не соберётся. */
export type Texts = typeof ru;

export type Locale = 'ru' | 'en';

export const TEXTS: Record<Locale, Texts> = { ru, en };

export const LOCALE_COOKIE = 'lang';

/** Всё незнакомое считаем русским: это основной язык приложения. */
export function toLocale(value: unknown): Locale {
  return value === 'en' ? 'en' : 'ru';
}
