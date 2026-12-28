import { afterEach, expect, it, vi } from 'vitest';
import { requestNotes } from '@/lib/request-notes';

afterEach(() => vi.unstubAllGlobals());

it.each([
  ['лимит Vercel Firewall', 429, 'BUSY'],
  ['таймаут хостинга', 504, 'TIMEOUT'],
  ['другой сбой хостинга', 500, 'UNAVAILABLE'],
])('понимает ответ не от нашего сервера: %s', async (_, status, code) => {
  vi.stubGlobal('fetch', async () => new Response('<html></html>', { status }));

  await expect(requestNotes('текст', new AbortController().signal)).rejects.toMatchObject({ code });
});
