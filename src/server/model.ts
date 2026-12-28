import { anthropic } from '@ai-sdk/anthropic';
import type { LanguageModel } from 'ai';
import { AppError } from '@/lib/errors';

const DEFAULT_MODEL = 'claude-opus-5-6';

/** Ключ читает сам SDK. Здесь проверяем, что он задан, чтобы вместо сбоя показать понятную ошибку. */
export function getModel(): LanguageModel {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new AppError('NOT_CONFIGURED', { cause: 'Не задан ANTHROPIC_API_KEY' });
  }
  return anthropic(process.env.LLM_MODEL || DEFAULT_MODEL);
}
