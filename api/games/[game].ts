import { games } from '../../src/data/games';
import { loadZzz } from '../_lib/zzz';

const adapters = new Map([['enka-zzz', loadZzz]]);

function fallback(status = 200, cache = 'no-store') {
  return Response.json({ fallback: true }, { status, headers: { 'Cache-Control': cache } });
}

export default {
  async fetch(request: Request) {
    if (request.method !== 'GET') {
      return Response.json({ fallback: true }, {
        status: 405,
        headers: { Allow: 'GET', 'Cache-Control': 'no-store' },
      });
    }

    const id = /^\/api\/games\/([a-z0-9-]+)\/?$/.exec(new URL(request.url).pathname)?.[1];
    const game = games.find(game => game.enabled && game.id === id);
    if (!game) return fallback(404);

    const account = process.env[game.envKey]?.trim();
    const load = adapters.get(game.adapter);
    if (!account || !load) return fallback();

    try {
      const result = await load(account, game, fetch);
      if (result) {
        return Response.json(result.profile, {
          headers: { 'Cache-Control': `s-maxage=${Math.max(3600, result.ttl)}, stale-while-revalidate=600` },
        });
      }
    } catch {
      // Request errors can contain private upstream URLs. Never log or return them.
    }
    return fallback(200, 's-maxage=60');
  },
};
