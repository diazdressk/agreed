import type { TextRange } from './notes';

/**
 * Готовит поиск по тексту. Найденный фрагмент возвращается позициями в исходной строке.
 *
 * Модель цитирует почти дословно, но может заменить «ё» на «е», кавычки, тире
 * или перенос строки. Поэтому сравниваем нормализованные строки, а позиции
 * переводим обратно в исходный текст. Сам текст нормализуем один раз: он бывает длинным.
 */
export function createFinder(text: string): (fragment: string) => TextRange | null {
  const haystack = normalize(text);

  return (fragment) => {
    const needle = normalize(trimPunctuation(fragment)).value;
    if (!needle) return null;

    let from = haystack.value.indexOf(needle);
    while (from !== -1) {
      const to = from + needle.length;
      if (isWholeWords(haystack.value, from, to)) {
        const start = haystack.positions[from] as number;
        const end = (haystack.positions[to - 1] as number) + 1;
        // Точку в конце предложения берём вместе с фразой.
        return { start, end: /[.!?…]/.test(text.charAt(end)) ? end + 1 : end };
      }
      from = haystack.value.indexOf(needle, from + 1);
    }

    return null;
  };
}

/** positions[i] — где в исходной строке стоит i-й символ нормализованной. */
function normalize(text: string): { value: string; positions: number[] } {
  const chars: string[] = [];
  const positions: number[] = [];

  for (let i = 0; i < text.length; i++) {
    let char = text.charAt(i);

    if (/\s/.test(char)) {
      if (chars.at(-1) === ' ') continue;
      char = ' ';
    } else if (/[«»“”„"]/.test(char)) {
      char = '"';
    } else if (/[‐‑‒–—−-]/.test(char)) {
      char = '-';
    } else {
      char = char.toLowerCase().replace('ё', 'е');
      // У редких букв строчная форма длиннее заглавной. Оставляем один символ, чтобы не сбить позиции.
      char = char.charAt(0);
    }

    chars.push(char);
    positions.push(i);
  }

  return { value: chars.join(''), positions };
}

function trimPunctuation(text: string): string {
  return text.replace(/^[\s«»“”„"'….,;:!?—–-]+|[\s«»“”„"'….,;:!?—–-]+$/g, '');
}

/** Чтобы «Аня» не нашлась внутри слова «Таня». */
function isWholeWords(text: string, from: number, to: number): boolean {
  const isLetter = (char: string) => /[\p{L}\p{N}]/u.test(char);
  return !isLetter(text.charAt(from - 1)) && !isLetter(text.charAt(to));
}
