import { z } from 'zod';
import { AppError, STATUS } from '@/lib/errors';
import { MAX_TRANSCRIPT_LENGTH } from '@/lib/notes';
import { createNotes } from '@/server/create-notes';
import { getModel } from '@/server/model';

/** Лимит работы функции на Vercel, в секундах. */
export const maxDuration = 60;

const requestSchema = z.object({ transcript: z.string() });

export async function POST(request: Request): Promise<Response> {
  try {
    const transcript = await readTranscript(request);
    // request.signal: если пользователь отменил запрос, модель тоже перестаёт работать.
    // На Vercel это включает supportsCancellation в vercel.json.
    const notes = await createNotes(transcript, { model: getModel(), signal: request.signal });
    return Response.json(notes);
  } catch (error) {
    const appError =
      error instanceof AppError ? error : new AppError('UNAVAILABLE', { cause: error });
    // Пользователь сам отменил запрос: это не сбой, писать в журнал нечего.
    if (!request.signal.aborted) logError(appError);
    return Response.json({ error: appError.code }, { status: STATUS[appError.code] });
  }
}

/** Клиент проверяет то же самое, но серверу нельзя полагаться на клиент. */
async function readTranscript(request: Request): Promise<string> {
  const body = requestSchema.safeParse(await request.json().catch(() => null));

  if (!body.success || !body.data.transcript.trim()) throw new AppError('EMPTY_TEXT');
  if (body.data.transcript.length > MAX_TRANSCRIPT_LENGTH) throw new AppError('TEXT_TOO_LONG');

  return body.data.transcript;
}

/** Пишем только код и причину. Текст встречи в логи попадать не должен. */
function logError({ code, cause }: AppError) {
  const reason = cause instanceof Error ? `${cause.name}: ${cause.message}` : (cause ?? '');
  console.error(`[notes] ${code}`, reason);
}
