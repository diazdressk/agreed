import { describe, expect, it } from 'vitest';
import { createFinder } from '@/lib/find-fragment';

function find(text: string, fragment: string) {
  const range = createFinder(text)(fragment);
  return range && text.slice(range.start, range.end);
}

describe('createFinder', () => {
  it('возвращает фрагмент так, как он написан в исходном тексте', () => {
    expect(find('Пётр:  «Сделаю\nк среде» — и всё', 'петр: "сделаю к среде" - и все')).toBe(
      'Пётр:  «Сделаю\nк среде» — и всё',
    );
  });

  it('не обращает внимания на знаки по краям цитаты', () => {
    expect(find('Аня подготовит макет, Борис проверит', '«Аня подготовит макет.»')).toBe(
      'Аня подготовит макет',
    );
  });

  it('ищет целые слова', () => {
    expect(find('Таня позвонит клиенту', 'аня')).toBeNull();
    expect(find('Таня позвонит, Аня напишет', 'Аня')).toBe('Аня');
  });

  it('не находит пустую цитату', () => {
    expect(find('Текст', '…')).toBeNull();
  });

  it('не сбивает позиции на буквах, у которых меняется длина', () => {
    expect(find('İİİ Аня сделает', 'Аня сделает')).toBe('Аня сделает');
  });
});
