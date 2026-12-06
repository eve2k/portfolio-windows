import { digest, isModerator, json, readJson, runScript, uuid } from './_lib/community.js';
import { editWindowMs, guestbookLimit } from '../shared/community.js';

const entryId = /^\d{13}:[0-9a-f]{64}$/;
const entries = ['guestbook:order', 'guestbook:entries'];

const list = `
  local ids = redis.call('ZREVRANGEBYLEX', KEYS[1], ARGV[1], '-', 'LIMIT', 0, 21)
  local result = {}
  for _, id in ipairs(ids) do
    result[#result + 1] = redis.call('HGET', KEYS[2], id)
  end
  return result
`;

const write = `
  local action, id, author, text, window = unpack(ARGV)
  local clock = redis.call('TIME')
  local now = clock[1] * 1000 + math.floor(clock[2] / 1000)

  if action == 'publish' then
    local previous = redis.call('GET', KEYS[5])
    if previous then
      local saved = redis.call('HGET', KEYS[2], previous)
      if not saved or cjson.decode(saved).hidden then return {404} end
      return {200, saved}
    end
    local retry = redis.call('TTL', KEYS[3])
    if tonumber(redis.call('GET', KEYS[4]) or '0') >= 8 then retry = math.max(retry, redis.call('TTL', KEYS[4])) end
    if retry >= 0 then return {429, math.max(1, retry)} end
    id = string.format('%.0f', now) .. ':' .. id
    local entry = cjson.encode({id = id, author = author, text = text, createdAt = now, locksAt = now + tonumber(window)})
    redis.call('HSET', KEYS[2], id, entry)
    redis.call('ZADD', KEYS[1], 0, id)
    redis.call('SET', KEYS[3], '1', 'EX', 30)
    if redis.call('INCR', KEYS[4]) == 1 then redis.call('EXPIRE', KEYS[4], 600) end
    redis.call('SET', KEYS[5], id, 'EX', 86400)
    return {201, entry}
  end

  local saved = redis.call('HGET', KEYS[2], id)
  if not saved then return {404} end
  local post = cjson.decode(saved)
  if post.hidden then return {404} end
  if action ~= 'hide' then
    if post.author ~= author then return {403} end
    if now >= post.locksAt then return {409} end
  end
  if action == 'edit' then
    post.text = text
    local updated = cjson.encode(post)
    redis.call('HSET', KEYS[2], id, updated)
    return {200, updated}
  end
  redis.call('ZREM', KEYS[1], id)
  if action == 'hide' then
    post.hidden = true
    redis.call('HSET', KEYS[2], id, cjson.encode(post))
  else
    redis.call('HDEL', KEYS[2], id)
  end
  return {200}
`;

function publicEntry(raw, viewer) {
  const { id, text, author, createdAt, locksAt } = JSON.parse(raw);
  return { id, text, createdAt, locksAt, mine: Boolean(viewer && viewer === author) };
}

export default {
  async fetch(request) {
    try {
      const token = request.headers.get('x-guestbook-author') ?? '';
      const author = uuid.test(token) ? digest(token.toLowerCase()) : '';
      if (request.method === 'GET') {
        const cursor = new URL(request.url).searchParams.get('before');
        if (cursor && !entryId.test(cursor)) return json({ error: 'invalid' }, 400);
        const result = await runScript(list, entries, cursor ? '(' + cursor : '+');
        const posts = result.slice(0, 20).map(raw => publicEntry(raw, author));
        return json({ posts, next: result.length > 20 ? posts.at(-1).id : null, now: Date.now() });
      }
      if (request.method !== 'POST') return json({ error: 'method' }, 405, { Allow: 'GET, POST' });

      const { action, id, text: value } = await readJson(request) ?? {};
      if (!['publish', 'edit', 'withdraw', 'hide'].includes(action)) return json({ error: 'invalid' }, 400);
      if (typeof id !== 'string' || !(action === 'publish' ? uuid : entryId).test(id)) return json({ error: 'invalid' }, 400);
      if (action === 'hide' ? !isModerator(request) : !author) return json({ error: 'forbidden' }, 403);
      const text = typeof value === 'string' ? value.trim() : '';
      if (['publish', 'edit'].includes(action) &&
          (!text || text.length > guestbookLimit || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text))) {
        return json({ error: 'invalid' }, 400);
      }

      // Vercel supplies this header at the edge. Outside Vercel only the author limit applies per browser.
      const ip = process.env.VERCEL === '1' && request.headers.get('x-vercel-forwarded-for');
      const requestId = action === 'publish' ? digest(author + id.toLowerCase()) : id;
      const keys = action === 'publish' ? [
        ...entries, 'guestbook:author:' + author, 'guestbook:rate:' + (ip ? digest(ip) : author),
        'guestbook:request:' + requestId,
      ] : entries;
      const [status, raw] = await runScript(write, keys, action, requestId, author, text, editWindowMs);
      if (status === 429) return json({ error: 'rate' }, status, { 'Retry-After': String(raw) });
      if (raw) return json({ post: publicEntry(raw, author), now: Date.now() }, status);
      if (status === 200) return json({ post: null });
      const error = { 403: 'forbidden', 404: 'missing', 409: 'locked' }[status];
      return json({ error }, status);
    } catch {
      return json({ error: 'unavailable' }, 503);
    }
  },
};
