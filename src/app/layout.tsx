import '@fontsource-variable/geologica/full.css';
import '@fontsource-variable/golos-text';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { TEXTS } from '@/i18n';
import { LocaleProvider } from '@/i18n/context';
import { getLocale } from '@/i18n/server';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const { pageTitle, pageDescription } = TEXTS[await getLocale()];
  return { title: pageTitle, description: pageDescription };
}

export const viewport: Viewport = { themeColor: '#2236c7' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      {/* Расширения браузера и RESTORE_SCRIPT дописывают в body атрибуты. Для React это не ошибка. */}
      <body suppressHydrationWarning>
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
