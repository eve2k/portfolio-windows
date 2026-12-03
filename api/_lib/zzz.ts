import type { Character, GameConfig, GameProfile, GearItem } from '../../shared/game-profile.js';

type RawRecord = Record<string, unknown>;

export interface ZzzCatalog {
  avatars: Record<string, { Name?: string; Rarity?: number }>;
  weapons: Record<string, { ItemName?: string; Rarity?: number }>;
  equipment: {
    Items?: Record<string, { SuitId?: number; Rarity?: number }>;
    Suits?: Record<string, { Name?: string }>;
  };
  locs: { en?: Record<string, string> };
}

const catalogs = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz';
const rarities: Record<number, string | undefined> = { 4: 'S', 3: 'A', 2: 'B' };

function record(value: unknown): RawRecord | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as RawRecord;
}

function integer(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return value;
}

function publicNickname(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  const nickname = value.trim().normalize('NFKC');
  if (nickname && !/\d{6,}/.test(nickname)) return nickname.slice(0, 64);
}

export function adaptZzz(raw: unknown, catalog: ZzzCatalog, game: GameConfig, updatedAt = new Date().toISOString()) {
  const response = record(raw);
  const player = record(response?.PlayerInfo);
  const detail = record(record(player?.SocialDetail)?.ProfileDetail);
  const avatars = record(player?.ShowcaseDetail)?.AvatarList;
  if (!Array.isArray(avatars)) return null;

  function name(key: string | undefined) {
    const value = key && catalog.locs?.en?.[key];
    return typeof value === 'string' ? value.trim().slice(0, 100) : '';
  }

  function weapon(rawWeapon: unknown): GearItem | undefined {
    const item = record(rawWeapon);
    const id = integer(item?.Id);
    if (id === undefined) return;
    const definition = catalog.weapons?.[id];
    return {
      name: name(definition?.ItemName),
      level: integer(item?.Level) ?? null,
      rarity: rarities[definition?.Rarity ?? 0],
      rank: integer(item?.UpgradeLevel),
    };
  }

  const characters: Character[] = [];
  for (const rawAvatar of avatars) {
    const avatar = record(rawAvatar);
    const id = integer(avatar?.Id);
    if (!avatar || id === undefined || (avatar.IsHidden != null && avatar.IsHidden !== false && avatar.IsHidden !== 0)) continue;

    const gear: GearItem[] = [];
    for (const entry of Array.isArray(avatar.EquippedList) ? avatar.EquippedList : []) {
      const slot = record(entry);
      const item = record(slot?.Equipment);
      const itemId = integer(item?.Id);
      if (itemId === undefined) continue;
      const definition = catalog.equipment?.Items?.[itemId];
      const suit = catalog.equipment?.Suits?.[definition?.SuitId ?? 0];
      gear.push({
        name: name(suit?.Name),
        level: integer(item?.Level) ?? null,
        rarity: rarities[definition?.Rarity ?? 0],
        slot: integer(slot?.Slot),
      });
    }

    const definition = catalog.avatars?.[id];
    characters.push({
      // The keys are assigned from display order, not from any upstream identifier.
      id: `character-${characters.length + 1}`,
      name: name(definition?.Name),
      level: integer(avatar.Level) ?? null,
      rarity: rarities[definition?.Rarity ?? 0] ?? null,
      rank: integer(avatar.TalentLevel),
      equipment: { weapon: weapon(avatar.Weapon), gear },
    });
  }

  const profile: GameProfile = {
    gameId: game.id,
    displayName: (game.showNickname ? publicNickname(detail?.Nickname) : undefined) || game.name,
    level: integer(detail?.Level) ?? null,
    characters,
    updatedAt,
    source: 'api',
  };
  return { profile, ttl: integer(response?.ttl) ?? 0 };
}

export async function loadZzz(account: string, game: GameConfig, request: typeof fetch) {
  if (!/^\d{1,20}$/.test(account)) return null;
  const signal = AbortSignal.timeout(6000);
  const response = await request(`https://enka.network/api/zzz/uid/${account}`, {
    headers: { 'User-Agent': 'eve2k-portfolio (public game showcase)', Accept: 'application/json' },
    redirect: 'error',
    signal,
  });
  if (!response.ok) return null;
  const raw: unknown = await response.json();

  // The showcase exposes catalogue references, not the public names or rarities.
  async function catalog(file: string) {
    const response = await request(`${catalogs}/${file}.json`, { signal });
    if (!response.ok) throw new Error('Catalogue unavailable');
    return response.json();
  }
  const [avatars, weapons, equipment, locs] = await Promise.all([
    catalog('avatars'), catalog('weapons'), catalog('equipments'), catalog('locs'),
  ]);
  return adaptZzz(raw, { avatars, weapons, equipment, locs }, game);
}
