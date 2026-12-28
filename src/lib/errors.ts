/** Код ошибки и HTTP-статус. Сервер отдаёт только код, а текст на нужном языке берёт клиент из i18n. */
export const STATUS = {
  EMPTY_TEXT: 400,
  TEXT_TOO_LONG: 413,
  BUSY: 503,
  LIMIT_REACHED: 503,
  TIMEOUT: 504,
  BAD_ANSWER: 502,
  UNAVAILABLE: 502,
  NOT_CONFIGURED: 500,
  /** До сервера не достучались, эту ошибку ставит сам клиент. */
  OFFLINE: 0,
} as const;

export type ErrorCode = keyof typeof STATUS;

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && Object.hasOwn(STATUS, value);
}

/** Без денег или ключа повтор ничего не даст: исправить это может только автор приложения. */
export function canRetry(code: ErrorCode): boolean {
  return code !== 'LIMIT_REACHED' && code !== 'NOT_CONFIGURED';
}

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    options?: ErrorOptions,
  ) {
    super(code, options);
    this.name = 'AppError';
  }
}
