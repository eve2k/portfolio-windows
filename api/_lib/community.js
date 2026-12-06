import { createHash, timingSafeEqual } from 'node:crypto';

export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const digest = value => createHash('sha256').update(value).digest('hex');
export const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

export function isModerator(request) {
  const secret = process.env.GUESTBOOK_MODERATOR_TOKEN;
  const token = request.headers.get('x-guestbook-moderator');
  return Boolean(secret && token && timingSafeEqual(Buffer.from(digest(secret)), Buffer.from(digest(token))));
}

export async function readJson(request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return null;
  if (request.headers.get('content-type')?.split(';')[0].toLowerCase() !== 'application/json') return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 4096) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function runScript(script, keys, ...args) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Community storage is not configured');
  const scope = process.env.VERCEL_ENV === 'production' ? 'production' : 'preview';
  const namespaced = keys.map(key => `eve2k:{community-${scope}}:${key}`);
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', script, namespaced.length, ...namespaced, ...args.map(String)]),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Community storage request failed');
  const data = await response.json();
  if (data.error || !Object.hasOwn(data, 'result')) throw new Error('Community storage command failed');
  return data.result;
}
