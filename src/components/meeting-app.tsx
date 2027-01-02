'use client';

import {
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocale } from '@/i18n/context';
import { AppError, type ErrorCode } from '@/lib/errors';
import { groupTasks } from '@/lib/group-tasks';
import { openPage, type Page, usePage } from '@/lib/page';
import { requestNotes } from '@/lib/request-notes';
import { RESTORE_SCRIPT, useSavedMeeting } from '@/lib/saved-meeting';
import { scrollToSource, scrollToTask } from '@/lib/scroll-to';
import { Failure } from './failure';
import { Intro } from './intro';
import { JumpButtons } from './jump-buttons';
import { LanguageSwitch } from './language-switch';
import styles from './meeting-app.module.css';
import { Notes } from './notes';
import { Progress } from './progress';
import { Skeleton } from './skeleton';
import { TranscriptForm } from './transcript-form';
import { TranscriptReading } from './transcript-reading';
import { TranscriptView } from './transcript-view';

/** Одно значение вместо нескольких флагов, поэтому «загрузка вместе с ошибкой» невозможна. */
type Activity = { status: 'idle' } | { status: 'loading' } | { status: 'failed'; code: ErrorCode };

const IDLE: Activity = { status: 'idle' };

export function MeetingApp() {
  const { locale, t } = useLocale();
  const [{ draft, edited, result }, update] = useSavedMeeting();
  const [activity, setActivity] = useState<Activity>(IDLE);
  const [activeTask, setActiveTask] = useState<number | null>(null);
  /** Задача, от которой перешли к цитате: на телефоне к ней нужно уметь вернуться. */
  const [leftTask, setLeftTask] = useState<number | null>(null);

  // Без результата показывать нечего, даже если в адресе остался #notes.
  const openedPage = usePage();
  const page = result ? openedPage : 'new';
  const text = page === 'edit' ? (edited ?? result?.transcript ?? '') : draft;

  /** Этот текст уже разобран: ответ будет тот же, и платить за него второй раз незачем. */
  const isKnown = (value: string) =>
    result !== null && squeezeSpaces(value) === squeezeSpaces(result.transcript);

  const request = useRef<AbortController | null>(null);
  const sheet = useRef<HTMLElement>(null);
  const afterSwitch = useRef({ scrollTop: 0, focusEdit: false });

  const groups = useMemo(
    () => (result ? groupTasks(result.notes.tasks, locale) : []),
    [result, locale],
  );

  const stop = useCallback(() => {
    request.current?.abort();
    setActivity(IDLE);
  }, []);

  // Ушли кнопкой «Назад» в браузере: ответ уже не нужен, и платить за него незачем.
  useEffect(() => {
    window.addEventListener('popstate', stop);
    return () => window.removeEventListener('popstate', stop);
  }, [stop]);

  // Между просмотром и правкой текст остаётся на том же месте, а фокус не теряется.
  useLayoutEffect(() => {
    if (page === 'new') return;
    const { scrollTop, focusEdit } = afterSwitch.current;
    afterSwitch.current = { scrollTop: 0, focusEdit: false };

    const field = sheet.current?.querySelector('textarea');
    field?.setSelectionRange(0, 0);
    if (field || focusEdit) {
      (field ?? sheet.current?.querySelector('button'))?.focus({ preventScroll: true });
    }
    sheet.current?.querySelector('[data-scroll]')?.scrollTo({ top: scrollTop });
  }, [page]);

  /** Открывает экран с начала. Если шёл разбор, он уже не нужен. */
  function goTo(page: Page) {
    stop();
    openPage(page);
    window.scrollTo({ top: 0 });
  }

  async function submit() {
    if (isKnown(text)) return goTo('notes');

    const controller = new AbortController();
    request.current = controller;
    setActiveTask(null);
    setLeftTask(null);
    setActivity({ status: 'loading' });
    window.scrollTo({ top: 0 });

    try {
      const notes = await requestNotes(text, controller.signal);
      if (controller.signal.aborted) return;
      update({ draft: text, edited: null, result: { transcript: text, notes } });
      setActivity(IDLE);
      if (page === 'edit') window.history.back();
      else openPage('notes');
    } catch (error) {
      if (controller.signal.aborted) return;
      setActivity({
        status: 'failed',
        code: error instanceof AppError ? error.code : 'UNAVAILABLE',
      });
    }
  }

  function changeText(value: string) {
    update(page === 'edit' ? { edited: value } : { draft: value });
    // Поле очистили или вернули разобранный текст: старое сообщение об ошибке больше ни к чему.
    if (!value || isKnown(value)) setActivity(IDLE);
  }

  function cancelRequest() {
    stop();
    // На телефоне форма ниже итогов, возвращаем к ней.
    if (page === 'edit') requestAnimationFrame(() => sheet.current?.scrollIntoView());
  }

  function rememberScroll(focusEdit: boolean) {
    const scrollTop = sheet.current?.querySelector('[data-scroll]')?.scrollTop ?? 0;
    afterSwitch.current = { scrollTop, focusEdit };
  }

  function edit() {
    rememberScroll(false);
    openPage('edit');
  }

  function cancelEdit() {
    rememberScroll(true);
    update({ edited: null });
    // В правку попадают только из итогов, поэтому предыдущий экран — это они.
    window.history.back();
  }

  /** Прошлые итоги не стираем: если нажали случайно, к ним вернёт «Назад» в браузере. */
  function startOver() {
    update({ draft: '' });
    goTo('new');
  }

  function goHome(event: MouseEvent) {
    // Открыть в новой вкладке должно получаться, как у любой ссылки.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    goTo('new');
  }

  function showSource(task: number) {
    setLeftTask(task);
    scrollToSource(task);
  }

  function showTask(task: number) {
    setLeftTask(null);
    scrollToTask(task);
  }

  const isIdle = activity.status === 'idle';
  const isCover = isIdle && page === 'new';

  return (
    <div className={styles.app}>
      <script>{RESTORE_SCRIPT}</script>
      <main className={styles.result} data-cover={isCover || undefined}>
        <header className={styles.header}>
          <a href="/" className={styles.logo} title={t.home} onClick={goHome}>
            {t.name}
          </a>
          <LanguageSwitch disabled={activity.status === 'loading'} />
        </header>

        {isCover && <Intro />}
        {isCover && (
          <div className={styles.placeholder}>
            <Skeleton title={48} lines={[92, 86, 95, 58]} />
            <Skeleton title={26} lines={[70, 84, 62, 78, 54]} />
          </div>
        )}
        {activity.status === 'loading' && <Progress onCancel={cancelRequest} />}
        {activity.status === 'failed' && <Failure code={activity.code} />}
        {isIdle && page !== 'new' && result && (
          <Notes
            notes={result.notes}
            groups={groups}
            transcript={result.transcript}
            onActivate={setActiveTask}
            onShowSource={page === 'notes' ? showSource : null}
            onStartOver={startOver}
          />
        )}
      </main>

      <section ref={sheet} className={styles.sheet} aria-label={t.transcript}>
        {activity.status === 'loading' ? (
          <TranscriptReading text={text} />
        ) : isIdle && page === 'notes' && result ? (
          <TranscriptView
            text={result.transcript}
            groups={groups}
            activeTask={activeTask}
            onEdit={edit}
            onShowTask={showTask}
          />
        ) : (
          <TranscriptForm
            key={page}
            text={text}
            isChanged={!isKnown(text)}
            onChange={changeText}
            onSubmit={submit}
            onCancelEdit={page === 'edit' ? cancelEdit : null}
          />
        )}
        {isCover && (
          <div className={styles.placeholder}>
            <Skeleton lines={[74, 46, 88, 62, 91, 38, 79, 55, 84, 67]} />
          </div>
        )}
      </section>

      {isIdle && page === 'notes' && <JumpButtons leftTask={leftTask} onShowTask={showTask} />}
    </div>
  );
}

/** Лишние пробелы и пустые строки смысла не меняют. */
function squeezeSpaces(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}
