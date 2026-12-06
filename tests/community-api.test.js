import { randomUUID } from 'node:crypto';
import { afterEach, expect, it, vi } from 'vitest';
import { digest } from '../api/_lib/community.js';
import guestbook from '../api/guestbook.js';
import visits from '../api/visits.js';
import { vietnamDay } from '../shared/community.js';

function post(path, data, headers = {}) {
  return new Request('https://portfolio.test/api/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('uses the Vietnam date at midnight and rejects cross-origin visit writes', async () => {
  expect(vietnamDay.format(new Date('2026-12-06T16:59:59.999Z'))).toBe('2026-12-06');
  expect(vietnamDay.format(new Date('2026-12-06T17:00:00.000Z'))).toBe('2026-12-07');
  const response = await visits.fetch(post('visits', { session: randomUUID() }, { Origin: 'https://other.test' }));
  expect(response.status).toBe(400);
});

it('rejects oversized posts and hides attempted without moderator credentials', async () => {
  vi.stubEnv('GUESTBOOK_MODERATOR_TOKEN', 'only-for-this-test');
  const author = { 'X-Guestbook-Author': randomUUID() };
  const oversized = await guestbook.fetch(post('guestbook', { action: 'publish', id: randomUUID(), text: 'x'.repeat(501) }, author));
  const hide = await guestbook.fetch(post('guestbook', { action: 'hide', id: `1796576400000:${'a'.repeat(64)}` }, author));
  expect(oversized.status).toBe(400);
  expect(hide.status).toBe(403);
});

it('marks ownership without leaking the stored author digest or sharing cached responses', async () => {
  const token = randomUUID();
  const row = { id: 'test', author: digest(token), text: 'Hello', createdAt: 1000, locksAt: 901000 };
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.test');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'storage-test');
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ result: [JSON.stringify(row)] })));
  const response = await guestbook.fetch(new Request('https://portfolio.test/api/guestbook', {
    headers: { 'X-Guestbook-Author': token },
  }));
  const { author, ...publicFields } = row;
  expect(response.headers.get('Cache-Control')).toBe('no-store');
  expect((await response.json()).posts).toEqual([{ ...publicFields, mine: true }]);
});
