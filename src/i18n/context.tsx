'use client';

import { createContext, type ReactNode, useContext } from 'react';
import { type Locale, TEXTS } from '.';

const LocaleContext = createContext<Locale>('ru');

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useLocale() {
  const locale = useContext(LocaleContext);
  return { locale, t: TEXTS[locale] };
}
