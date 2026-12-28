import { AppError, isErrorCode } from './errors';
import type { MeetingNotes } from './notes';

/** Сервер укладывается в минуту. Если молчит дольше, ждать нечего. */
const TIMEOUT_MS = 65_000;

/** Отправляет текст на сервер. Любая неудача превращается в AppError с понятным кодом. */
export async function requestNotes(transcript: string, signal: AbortSignal): Promise<MeetingNotes> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);

  try {
    const response = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript }),
      signal: AbortSignal.any([signal, timeout]),
    });

    if (response.ok) return await response.json();
    throw new AppError(await readErrorCode(response));
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(timeout.aborted ? 'TIMEOUT' : 'OFFLINE', { cause: error });
  }
}

/** Вместо нашего JSON может прийти страница ошибки от хостинга. */
async function readErrorCode(response: Response) {
  const body = await response.json().catch(() => null);
  if (isErrorCode(body?.error)) return body.error;
  // Так отвечает Vercel Firewall, когда с одного адреса приходит слишком много запросов.
  if (response.status === 429) return 'BUSY';
  return response.status === 504 ? 'TIMEOUT' : 'UNAVAILABLE';
}
