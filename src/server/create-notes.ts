import {
  APICallError,
  generateText,
  type LanguageModel,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  Output,
  RetryError,
} from 'ai';
import { AppError } from '@/lib/errors';
import type { MeetingNotes } from '@/lib/notes';
import { buildPrompt, extractionSchema, INSTRUCTIONS } from './extraction';
import { verifyExtraction } from './verify';

/** Чуть меньше лимита функции (60 с), чтобы успеть ответить понятной ошибкой. */
const TIMEOUT_MS = 55_000;

type Options = { model: LanguageModel; signal?: AbortSignal };

export async function createNotes(
  transcript: string,
  { model, signal }: Options,
): Promise<MeetingNotes> {
  try {
    const { output } = await generateText({
      model,
      instructions: INSTRUCTIONS,
      prompt: buildPrompt(transcript),
      output: Output.object({ schema: extractionSchema }),
      // Извлечение фактов не требует долгих рассуждений, а пользователь ждёт ответа.
      reasoning: 'low',
      // Защита модели может ошибочно отказать. Тогда API само повторит запрос на запасной модели.
      providerOptions: { anthropic: { fallbacks: 'default' } },
      maxOutputTokens: 16_000,
      maxRetries: 1,
      timeout: TIMEOUT_MS,
      abortSignal: signal,
    });

    return verifyExtraction(output, transcript);
  } catch (error) {
    throw toAppError(error);
  }
}

function toAppError(error: unknown): AppError {
  const cause = RetryError.isInstance(error) ? error.lastError : error;

  if (cause instanceof Error && ['TimeoutError', 'AbortError'].includes(cause.name)) {
    return new AppError('TIMEOUT', { cause });
  }
  if (NoObjectGeneratedError.isInstance(cause) || NoOutputGeneratedError.isInstance(cause)) {
    return new AppError('BAD_ANSWER', { cause });
  }
  if (APICallError.isInstance(cause)) {
    if (isOutOfBudget(cause)) return new AppError('LIMIT_REACHED', { cause });
    if (cause.statusCode === 429 || cause.statusCode === 529)
      return new AppError('BUSY', { cause });
    if (cause.statusCode === 401 || cause.statusCode === 403) {
      return new AppError('NOT_CONFIGURED', { cause });
    }
  }
  return new AppError('UNAVAILABLE', { cause });
}

/** Кончились деньги на счёте или сработал лимит трат. Своего кода у этих ошибок нет, отличаем по тексту. */
function isOutOfBudget({ statusCode, message }: APICallError): boolean {
  return statusCode === 402 || (statusCode === 400 && /usage limits|credit balance/i.test(message));
}
