import { useSyncExternalStore } from 'react';

/**
 * Экран записан в адресе: #notes — итоги, #edit — правка текста, без решётки — новая встреча.
 * Поэтому «Назад» в браузере и на телефоне ведёт на предыдущий экран, а не с сайта.
 */
export type Page = 'new' | 'notes' | 'edit';

const PAGE_CHANGE = 'pagechange';

export function usePage(): Page {
  return useSyncExternalStore(subscribe, readPage, () => 'new');
}

export function openPage(page: Page) {
  if (page === readPage()) return;
  const { pathname } = window.location;
  window.history.pushState(null, '', page === 'new' ? pathname : `#${page}`);
  window.dispatchEvent(new Event(PAGE_CHANGE));
}

function readPage(): Page {
  const { hash } = window.location;
  if (hash === '#notes') return 'notes';
  return hash === '#edit' ? 'edit' : 'new';
}

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(PAGE_CHANGE, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(PAGE_CHANGE, onChange);
  };
}
