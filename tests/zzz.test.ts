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
        title: 'Sample Title',
        titleVi: 'Danh hiệu mẫu',
        badges: [{ type: 1, value: 7 }],
        updatedAt,
        characters: [{
          id: 'character-1',
          agentId: 91,
          name: 'Sample Agent',
          level: 50,
          rarity: 'S',
          rank: 3,
          promotion: 4,
          coreSkill: 2,
          skills: [{ index: 0, level: 10 }],
          equipment: {
            weapon: { name: 'Sample Engine', level: 50, rarity: 'A', rank: 1, modification: 4 },
            gear: [{
              name: 'Sample Set', level: 12, rarity: 'S', slot: 1,
              mainStat: { name: 'HP', value: expect.closeTo(1870) },
              subStats: [{ name: 'CRIT Rate', nameVi: 'Tỷ lệ bạo kích', value: 0.072, percent: true, increases: 2 }],
            }],
          },
        }],
      },
    });
    expect(JSON.stringify(result)).not.toMatch(/uid|FAKE-|Example Proxy|Private signature/i);
  });

  it('maps Inter-Knot level independently from Agent level and resolves title variants', () => {
    const input = structuredClone(zzzFixture);
    Object.assign(input.PlayerInfo.SocialDetail.ProfileDetail, { TitleInfo: { Title: 97 } });
    const profile = adaptZzz(input, zzzCatalog, games[0])?.profile;
    expect(profile?.level).toBe(45);
    expect(profile?.characters[0].level).toBe(50);
    expect(profile?.title).toBe('Sample Variant');
  });

  it('opts in separately for nickname and status, and rejects obscured account numbers', () => {
    const game = { ...games[0], showNickname: true };
    expect(adaptZzz(zzzFixture, zzzCatalog, game)?.profile.displayName).toBe('Example Proxy');
    expect(adaptZzz(zzzFixture, zzzCatalog, game)?.profile.statusMessage).toBeUndefined();
    const statusGame = { ...games[0], showStatusMessage: true };
    expect(adaptZzz(zzzFixture, zzzCatalog, statusGame)?.profile).toMatchObject({
      displayName: game.name, statusMessage: 'Private signature',
    });
    const input = structuredClone(zzzFixture);
    input.PlayerInfo.SocialDetail.ProfileDetail.Nickname = 'Proxy 00000000';
    input.PlayerInfo.SocialDetail.Desc = 'Example ０００-０００';
    expect(adaptZzz(input, zzzCatalog, game)?.profile.displayName).toBe(game.name);
    expect(adaptZzz(input, zzzCatalog, statusGame)?.profile.statusMessage).toBeUndefined();
  });

  it.each([[2, 3.6], [3, 3], [4, 2.4]])('uses the rarity scale for disc rarity %i', (rarity, growth) => {
    const catalog = structuredClone(zzzCatalog);
    catalog.equipment.Items![93].Rarity = rarity;
    const input = structuredClone(zzzFixture);
    const item = input.PlayerInfo.ShowcaseDetail.AvatarList[0].EquippedList![0].Equipment;
    // Exercise the alternate main-stat field documented by Enka.
    Object.assign(item, { MainStatList: item.MainPropertyList, MainPropertyList: undefined });
    const stat = adaptZzz(input, catalog, games[0])?.profile.characters[0].equipment.gear[0].mainStat;
    expect(stat?.value).toBeCloseTo(550 * (1 + growth));
  });

  it('rejects a missing showcase, but accepts an intentionally empty roster', () => {
    expect(adaptZzz({ PlayerInfo: {} }, zzzCatalog, games[0])).toBeNull();
    const input = structuredClone(zzzFixture);
    input.PlayerInfo.ShowcaseDetail.AvatarList.length = 0;
    expect(adaptZzz(input, zzzCatalog, games[0])?.profile.characters).toEqual([]);
  });
});
