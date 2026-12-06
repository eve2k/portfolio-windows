import { digest, json, readJson, runScript, uuid } from './_lib/community.js';
import { vietnamDay } from '../shared/community.js';

const visit = `
  if redis.call('SADD', KEYS[1], ARGV[1]) == 1 then
    redis.call('EXPIREAT', KEYS[1], ARGV[2])
  end
  return redis.call('SCARD', KEYS[1])
`;

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json({ error: 'method' }, 405, { Allow: 'POST' });
    const { session } = await readJson(request) ?? {};
    if (typeof session !== 'string' || !uuid.test(session)) return json({ error: 'invalid' }, 400);
    const day = vietnamDay.format(new Date());
    const expires = Date.parse(day + 'T00:00:00+07:00') / 1000 + 2 * 86400;
    try {
      const count = await runScript(visit, ['visits:' + day], digest(session.toLowerCase()), expires);
      return json({ count, day });
    } catch {
      return json({ error: 'unavailable' }, 503);
    }
  },
};
