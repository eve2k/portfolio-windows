import { afterEach, describe, expect, it, vi } from 'vitest';
import handler from '../api/games/[game]';
import { zzzCatalog, zzzFixture } from './zzz-fixture';

const request = (path: string) => handler.fetch(new Request(`https://portfolio.example/api/games/${path}`));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('game profile API', () => {
  it('returns 404 for an unknown game even when a valid game is in the query', async () => {
    const upstream = vi.fn();
    vi.stubGlobal('fetch', upstream);
    const response = await request('missing?game=zzz');
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ fallback: true });
    expect(upstream).not.toHaveBeenCalled();
  });

  it('uses manual data when the server is not configured', async () => {
    const upstream = vi.fn();
    vi.stubGlobal('fetch', upstream);
    vi.stubEnv('ZZZ_UID', '');
    const response = await request('zzz');
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ fallback: true });
    expect(upstream).not.toHaveBeenCalled();
  });

  it('falls back on rate limits or transport errors without disclosing details', async () => {
    vi.stubEnv('ZZZ_UID', '0000000000');
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(Response.json({ message: 'private error' }, { status: 429 }))
      .mockRejectedValueOnce(new Error('private request URL')));

    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await request('zzz');
      expect(response.status).toBe(200);
      expect(response.headers.get('cache-control')).toBe('s-maxage=60');
      expect(await response.json()).toEqual({ fallback: true });
    }
  });

  it('returns a filtered profile and uses the greater of Enka TTL and one hour', async () => {
    vi.stubEnv('ZZZ_UID', '0000000000');
    const upstream = vi.fn((url: string) => {
      const path = new URL(url).pathname;
      if (path.startsWith('/api/zzz/')) return Promise.resolve(Response.json(zzzFixture));
      const names = { avatars: zzzCatalog.avatars, weapons: zzzCatalog.weapons, equipments: zzzCatalog.equipment,
        locs: zzzCatalog.locs, property: zzzCatalog.property, titles: zzzCatalog.titles };
      const file = path.split('/').at(-1)?.replace('.json', '') as keyof typeof names;
      return Promise.resolve(Response.json(names[file]));
    });
    vi.stubGlobal('fetch', upstream);

    const response = await request('zzz');
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('s-maxage=7200, stale-while-revalidate=600');
    expect(upstream.mock.calls[0][0]).toBe('https://enka.network/api/zzz/uid/0000000000');
    const text = await response.text();
    expect(text).not.toMatch(/uid|0000000000|FAKE-|Private signature|Example Proxy/i);
    expect(JSON.parse(text)).toMatchObject({ gameId: 'zzz', source: 'api', characters: [{ name: 'Sample Agent' }] });
  });
});
