import { digest, json, readJson, runScript, uuid } from './_lib/community.js';

const visit = `
  redis.call('SADD', KEYS[1], ARGV[1])
  return redis.call('SCARD', KEYS[1])
`;

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json({ error: 'method' }, 405, { Allow: 'POST' });
    const { visitor } = await readJson(request) ?? {};
    if (typeof visitor !== 'string' || !uuid.test(visitor)) return json({ error: 'invalid' }, 400);
    try {
      const count = await runScript(visit, ['visitors:total'], digest(visitor.toLowerCase()));
      return json({ count });
    } catch {
      return json({ error: 'unavailable' }, 503);
    }
  },
};
