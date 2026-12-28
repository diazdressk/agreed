/** Прокрутка: от задачи к месту в тексте, обратно и в самое начало. */

export const taskId = (index: number) => `task-${index}`;

export function scrollToTask(index: number) {
  scrollTo(`#${taskId(index)}`);
}

/** Фрагмент может относиться к нескольким задачам, поэтому в data-source лежит список номеров. */
export function scrollToSource(index: number) {
  scrollTo(`[data-source~="${index}"]`);
}

/** data-scroll стоит на блоках со своей прокруткой. */
export function scrollToTop() {
  for (const target of [window, ...document.querySelectorAll('[data-scroll]')]) {
    target.scrollTo({ top: 0, behavior: behavior() });
  }
  // Кнопка сейчас исчезнет, поэтому переносим фокус на заголовок.
  document.querySelector('h1')?.focus({ preventScroll: true });
}

function scrollTo(selector: string) {
  document.querySelector(selector)?.scrollIntoView({ behavior: behavior(), block: 'center' });
}

function behavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}
