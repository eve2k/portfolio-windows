declare const process: { env: Record<string, string | undefined> };

const adapters = new Map([
  ['enka-zzz', async () => (await import('../_lib/zzz.js')).loadZzz],
]);

function fallback(status = 200, cache = 'no-store') {
  return Response.json({ fallback: true }, { status, headers: { 'Cache-Control': cache } });
}

export default {
  async fetch(request: Request) {
    try {
      if (request.method !== 'GET') {
        return Response.json({ fallback: true }, {
          status: 405,
          headers: { Allow: 'GET', 'Cache-Control': 'no-store' },
        });
      }

      // Load dependencies inside the error boundary so import failures return a safe response.
      const { games } = await import('../../shared/games.js');
      const id = /^\/api\/games\/([a-z0-9-]+)\/?$/.exec(new URL(request.url).pathname)?.[1];
      const game = games.find(game => game.enabled && game.id === id);
      if (!game) return fallback(404);

      const account = process.env[game.envKey]?.trim();
      if (!account) {
        console.warn('Games: profile environment variable is missing.');
        return fallback();
      }

      const load = await adapters.get(game.adapter)?.();
      const result = await load?.(account, game, fetch);
      if (result) {
        return Response.json(result.profile, {
          headers: { 'Cache-Control': `s-maxage=${Math.max(3600, result.ttl)}, stale-while-revalidate=600` },
        });
      }
      console.warn('Games: live profile unavailable.');
    } catch {
      console.warn('Games: failed to load live profile.');
    }
    return fallback(200, 's-maxage=60');
  },
};
