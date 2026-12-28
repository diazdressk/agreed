import { useEffect, useState } from 'react';
import { useLocale } from '@/i18n/context';
import { formatNotes } from '@/lib/format-notes';
import type { MeetingNotes } from '@/lib/notes';
import { Button } from './button';

export function CopyButton({ notes }: { notes: MeetingNotes }) {
  const { locale, t } = useLocale();
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(formatNotes(notes, locale));
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <Button look="secondary" onClick={copy} aria-live="polite">
      {t.copy[state]}
    </Button>
  );
}
