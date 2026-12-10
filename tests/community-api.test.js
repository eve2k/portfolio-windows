import { randomUUID } from 'node:crypto';
import { afterEach, expect, it, vi } from 'vitest';
import { digest } from '../api/_lib/community.js';
import guestbook from '../api/guestbook.js';
import visits from '../api/visits.js';

function post(path, data, headers = {}) {
  return new Request('https://portfolio.test/api/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('rejects invalid IDs and cross-origin visit writes', async () => {
  const response = await visits.fetch(post('visits', { visitor: randomUUID() }, { Origin: 'https://other.test' }));
  expect(response.status).toBe(400);
  expect((await visits.fetch(post('visits', { visitor: 'invalid' }))).status).toBe(400);
});

it('counts distinct browsers across days without expiring their IDs', async () => {
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.test');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'storage-test');
  vi.stubEnv('VERCEL_ENV', 'production');
  const stored = new Set();
  vi.stubGlobal('fetch', vi.fn(async (_url, { body }) => {
    const [command, script, keys, key, id, ...extra] = JSON.parse(body);
    expect([command, keys, key, extra]).toEqual(['EVAL', 1, 'eve2k:{community-production}:visitors:total', []]);
    expect(script).toContain('SADD');
    expect(script).toContain('SCARD');
    expect(script).not.toMatch(/EXPIRE/i);
    expect(id).toMatch(/^[a-f0-9]{64}$/);
    stored.add(id);
    return Response.json({ result: stored.size });
  }));
  const first = randomUUID();
  const count = async visitor => (await visits.fetch(post('visits', { visitor }))).json();
  vi.setSystemTime(new Date('2026-12-06T16:59:59Z'));
  expect(await count(first)).toEqual({ count: 1 });
  vi.setSystemTime(new Date('2026-12-07T17:00:00Z'));
  expect(await count(first.toUpperCase())).toEqual({ count: 1 });
  expect(await count(randomUUID())).toEqual({ count: 2 });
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
