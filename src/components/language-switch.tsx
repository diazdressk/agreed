import { startTransition, useOptimistic } from 'react';
import type { Locale } from '@/i18n';
import { useLocale } from '@/i18n/context';
import { setLocale } from '@/i18n/set-locale';
import styles from './language-switch.module.css';

const LANGUAGES = [
  { locale: 'ru', short: 'Ру', full: 'Русский' },
  { locale: 'en', short: 'En', full: 'English' },
] as const;

export function LanguageSwitch({ disabled }: { disabled: boolean }) {
  // Кнопка переключается сразу, не дожидаясь ответа сервера.
  const [current, setCurrent] = useOptimistic(useLocale().locale);

  function choose(locale: Locale) {
    startTransition(async () => {
      setCurrent(locale);
      await setLocale(locale);
    });
  }

  return (
    <div className={styles.switch}>
      {LANGUAGES.map(({ locale, short, full }) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          title={full}
          disabled={disabled}
          aria-pressed={locale === current}
          className={styles.language}
          onClick={() => locale !== current && choose(locale)}
        >
          {short}
        </button>
      ))}
    </div>
  );
}
