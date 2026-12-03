import { describe, expect, it } from 'vitest';
import { adaptZzz } from '../api/_lib/zzz';
import { games } from '../shared/games.js';
import { zzzCatalog, zzzFixture } from './zzz-fixture';

const updatedAt = '2025-01-01T00:00:00.000Z';

describe('Enka ZZZ adapter', () => {
  it('returns only the public schema, with local keys and no private fields', () => {
    const result = adaptZzz(zzzFixture, zzzCatalog, games[0], updatedAt);
    expect(result).toStrictEqual({
      ttl: 7200,
      profile: {
        gameId: 'zzz',
        displayName: 'Zenless Zone Zero',
        level: 45,
        source: 'api',
        updatedAt,
        characters: [{
          id: 'character-1',
          name: 'Sample Agent',
          level: 50,
          rarity: 'S',
          rank: 2,
          equipment: {
            weapon: { name: 'Sample Engine', level: 50, rarity: 'A', rank: 1 },
            gear: [{ name: 'Sample Set', level: 12, rarity: 'S', slot: 1 }],
          },
        }],
      },
    });
    expect(JSON.stringify(result)).not.toMatch(/uid|FAKE-|Example Proxy|Private signature/i);
  });

  it('shows a safe nickname only on opt-in and never returns the signature', () => {
    const game = { ...games[0], showNickname: true };
    expect(adaptZzz(zzzFixture, zzzCatalog, game)?.profile.displayName).toBe('Example Proxy');
    const input = structuredClone(zzzFixture);
    input.PlayerInfo.SocialDetail.ProfileDetail.Nickname = 'Proxy 00000000';
    expect(adaptZzz(input, zzzCatalog, game)?.profile.displayName).toBe(game.name);
  });

  it('rejects a missing showcase, but accepts an intentionally empty roster', () => {
    expect(adaptZzz({ PlayerInfo: {} }, zzzCatalog, games[0])).toBeNull();
    const input = structuredClone(zzzFixture);
    input.PlayerInfo.ShowcaseDetail.AvatarList.length = 0;
    expect(adaptZzz(input, zzzCatalog, games[0])?.profile.characters).toEqual([]);
  });
});
