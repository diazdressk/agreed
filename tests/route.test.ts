import { APICallError } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/notes/route';
import { AppError } from '@/lib/errors';
import { getModel } from '@/server/model';

vi.mock('@/server/model');

const transcript = 'Аня подготовит макет.';

type Generate = NonNullable<ConstructorParameters<typeof MockLanguageModelV4>[0]>['doGenerate'];

function modelThat(doGenerate: Generate) {
  const model = new MockLanguageModelV4({ doGenerate });
  vi.mocked(getModel).mockReturnValue(model);
  return model;
}

function modelAnswers(text: string) {
  return modelThat({
    content: [{ type: 'text', text }],
    finishReason: { unified: 'stop', raw: undefined },
    usage: {
      inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
      outputTokens: { total: 1, text: 1, reasoning: undefined },
    },
    warnings: [],
  });
}

function modelFails(statusCode: number, message = 'Ошибка провайдера') {
  return modelThat(async () => {
    throw new APICallError({
      message,
      url: 'https://example.com',
      requestBodyValues: { prompt: transcript },
      statusCode,
      isRetryable: false,
    });
  });
}

async function post(body: unknown) {
  const response = await POST(
    new Request('http://localhost/api/notes', { method: 'POST', body: JSON.stringify(body) }),
  );
  return { status: response.status, body: await response.json() };
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('POST /api/notes', () => {
  it('возвращает резюме и задачи', async () => {
    modelAnswers(
      JSON.stringify({
        summary: 'Обсудили макет.',
        tasks: [
          {
            quote: 'Аня подготовит макет',
            title: 'Подготовить макет',
            assignees: [{ name: 'Аня', mention: 'Аня' }],
            deadline: null,
          },
        ],
      }),
    );

    expect(await post({ transcript })).toEqual({
      status: 200,
      body: {
        summary: 'Обсудили макет.',
        tasks: [
          {
            title: 'Подготовить макет',
            assignees: ['Аня'],
            deadline: null,
            source: { start: 0, end: 21 },
          },
        ],
      },
    });
  });

  it.each([
    ['пустой текст', { transcript: ' \n ' }, 400, 'EMPTY_TEXT'],
    ['запрос без текста', {}, 400, 'EMPTY_TEXT'],
    ['слишком длинный текст', { transcript: 'а'.repeat(100_001) }, 413, 'TEXT_TOO_LONG'],
  ])('не тратит вызов модели на %s', async (_, body, status, error) => {
    const model = modelAnswers('{}');

    expect(await post(body)).toEqual({ status, body: { error } });
    expect(model.doGenerateCalls).toHaveLength(0);
  });

  it('сообщает, если модель ответила не по схеме', async () => {
    modelAnswers('Вот ваше резюме!');
    expect((await post({ transcript })).body).toEqual({ error: 'BAD_ANSWER' });
  });

  it.each([
    [429, 'BUSY'],
    [401, 'NOT_CONFIGURED'],
    [500, 'UNAVAILABLE'],
  ])('переводит ошибку провайдера %i в %s', async (statusCode, error) => {
    modelFails(statusCode);
    expect((await post({ transcript })).body).toEqual({ error });
  });

  it.each([
    [400, 'You have reached your specified API usage limits.'],
    [400, 'Your credit balance is too low to access the Anthropic API.'],
    [402, 'Billing error'],
  ])('отличает закончившийся бюджет от сбоя: %i %s', async (statusCode, message) => {
    modelFails(statusCode, message);
    expect((await post({ transcript })).body).toEqual({ error: 'LIMIT_REACHED' });
  });

  it('сообщает, если не задан ключ', async () => {
    vi.mocked(getModel).mockImplementation(() => {
      throw new AppError('NOT_CONFIGURED');
    });
    expect((await post({ transcript })).body).toEqual({ error: 'NOT_CONFIGURED' });
  });

  it('не пишет текст встречи в логи', async () => {
    modelFails(500);
    await post({ transcript });
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('макет');
  });
});
