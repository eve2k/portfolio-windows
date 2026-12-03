import type { Character, DiscStat, GameConfig, GameProfile, GearItem } from '../../shared/game-profile.js';

type RawRecord = Record<string, unknown>;

export interface ZzzCatalog {
  avatars: Record<string, { Name?: string; Rarity?: number }>;
  weapons: Record<string, { ItemName?: string; Rarity?: number }>;
  equipment: {
    Items?: Record<string, { SuitId?: number; Rarity?: number }>;
    Suits?: Record<string, { Name?: string }>;
  };
  property?: Record<string, { Name?: string; Format?: string }>;
  titles?: {
    Titles?: Record<string, { TitleText?: string }>;
    TitleVariants?: Record<string, { TitleText?: string }>;
  };
  locs: { en?: Record<string, string>; vi?: Record<string, string> };
}

const catalogs = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz';
const rarities: Record<number, string | undefined> = { 4: 'S', 3: 'A', 2: 'B' };
const rarityScales: Record<number, number | undefined> = { 4: 20, 3: 25, 2: 30 };
const skillIndexes = [0, 1, 2, 3, 5, 6];
const badgeTypes = [1, 2, 3, 4];

function record(value: unknown): RawRecord | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as RawRecord;
}

function integer(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return value;
}

function publicText(value: unknown, limit: number, account?: string): string | undefined {
  if (typeof value !== 'string') return;
  const text = value.trim().normalize('NFKC').replace(/[\p{Cf}\p{Cc}]/gu, '');
  // Reject long numbers even if a player inserts punctuation between the digits.
  const digits = text.replace(/[^\p{Nd}]/gu, '');
  if (text && digits.length < 6 && !(account && digits.includes(account))) return text.slice(0, limit);
}

export function adaptZzz(raw: unknown, catalog: ZzzCatalog, game: GameConfig, updatedAt = new Date().toISOString(), account?: string) {
  const response = record(raw);
  const player = record(response?.PlayerInfo);
  const social = record(player?.SocialDetail);
  const detail = record(social?.ProfileDetail);
  const avatars = record(player?.ShowcaseDetail)?.AvatarList;
  if (!Array.isArray(avatars)) return null;

  function name(key: string | undefined, language: 'en' | 'vi' = 'en') {
    const value = key && catalog.locs?.[language]?.[key];
    return typeof value === 'string' ? value.trim().slice(0, 100) : '';
  }

  function localizedName(key: string | undefined) {
    const nameVi = name(key, 'vi');
    return { name: name(key), ...(nameVi && { nameVi }) };
  }

  function discStat(rawStat: unknown, multiplierPercent: number, rolls?: number): DiscStat | undefined {
    const stat = record(rawStat);
    const id = integer(stat?.PropertyId);
    const base = integer(stat?.PropertyValue);
    if (id === undefined || base === undefined) return;
    const definition = catalog.property?.[id];
    const labels = localizedName(definition?.Name);
    if (!labels.name) return;
    const percent = definition?.Format?.includes('%') === true;
    const unit = percent ? 10_000 : definition?.Name === 'SpRecover' ? 100 : 1;
    return {
      ...labels,
      value: base * multiplierPercent / (100 * unit),
      ...(percent && { percent }),
      ...(rolls !== undefined && { increases: rolls - 1 }),
    };
  }

  function weapon(rawWeapon: unknown): GearItem | undefined {
    const item = record(rawWeapon);
    const id = integer(item?.Id);
    if (id === undefined) return;
    const definition = catalog.weapons?.[id];
    return {
      ...localizedName(definition?.ItemName),
      level: integer(item?.Level) ?? null,
      rarity: rarities[definition?.Rarity ?? 0],
      rank: integer(item?.UpgradeLevel),
      modification: integer(item?.BreakLevel),
    };
  }

  const characters: Character[] = [];
  for (const rawAvatar of avatars) {
    const avatar = record(rawAvatar);
    const id = integer(avatar?.Id);
    if (!avatar || id === undefined || (avatar.IsHidden != null && avatar.IsHidden !== false && avatar.IsHidden !== 0)) continue;

    const gear: GearItem[] = [];
    const occupiedSlots = new Set<number>();
    for (const entry of Array.isArray(avatar.EquippedList) ? avatar.EquippedList : []) {
      const slot = record(entry);
      const item = record(slot?.Equipment);
      const itemId = integer(item?.Id);
      const position = integer(slot?.Slot);
      if (itemId === undefined || position === undefined || position < 1 || position > 6 || occupiedSlots.has(position)) continue;
      occupiedSlots.add(position);
      const definition = catalog.equipment?.Items?.[itemId];
      const suit = catalog.equipment?.Suits?.[definition?.SuitId ?? 0];
      const level = integer(item?.Level);
      const scale = rarityScales[definition?.Rarity ?? 0];
      // The docs call this rarity formula approximate. The live API also uses MainPropertyList.
      const main = item?.MainPropertyList ?? item?.MainStatList;
      const mainStat = Array.isArray(main) && level !== undefined && scale !== undefined
        ? discStat(main[0], 100 + level * scale)
        : undefined;
      const subStats = (Array.isArray(item?.RandomPropertyList) ? item.RandomPropertyList : []).flatMap(entry => {
        const rolls = integer(record(entry)?.PropertyLevel);
        const stat = rolls ? discStat(entry, rolls * 100, rolls) : undefined;
        return stat ? [stat] : [];
      });
      gear.push({
        ...localizedName(suit?.Name),
        level: level ?? null,
        rarity: rarities[definition?.Rarity ?? 0],
        slot: position,
        ...(mainStat && { mainStat }),
        ...(subStats.length && { subStats }),
      });
    }

    const definition = catalog.avatars?.[id];
    const rank = integer(avatar.TalentLevel);
    const coreSkill = integer(avatar.CoreSkillEnhancement);
    const promotion = integer(avatar.PromotionLevel);
    const skills = (Array.isArray(avatar.SkillLevelList) ? avatar.SkillLevelList : []).flatMap(entry => {
      const skill = record(entry);
      const index = integer(skill?.Index);
      const level = integer(skill?.Level);
      if (index === undefined || level === undefined || !skillIndexes.includes(index)) return [];
      // Mindscape upgrades affect combat skills; the Core Skill has its own A–F progression.
      const bonus = (rank ?? 0) >= 5 ? 4 : (rank ?? 0) >= 3 ? 2 : 0;
      return [{ index, level: index === 5 ? level : level + bonus }];
    });
    characters.push({
      // Use a local key; only expose a confirmed, public Agent catalogue ID.
      id: `character-${characters.length + 1}`,
      ...(definition && { agentId: id }),
      ...localizedName(definition?.Name),
      level: integer(avatar.Level) ?? null,
      rarity: rarities[definition?.Rarity ?? 0] ?? null,
      rank,
      ...(promotion !== undefined && { promotion }),
      ...(coreSkill !== undefined && coreSkill <= 6 && { coreSkill }),
      ...(skills.length && { skills }),
      equipment: { weapon: weapon(avatar.Weapon), gear },
    });
  }

  const titleId = integer(record(detail?.TitleInfo)?.Title) ?? integer(detail?.Title) ?? 0;
  const titleKey = (catalog.titles?.TitleVariants?.[titleId] ?? catalog.titles?.Titles?.[titleId])?.TitleText;
  const title = name(titleKey);
  const titleVi = name(titleKey, 'vi');
  const badges = (Array.isArray(social?.MedalList) ? social.MedalList : []).flatMap(entry => {
    const medal = record(entry);
    const type = integer(medal?.MedalType);
    const value = integer(medal?.Value);
    // TODO: map newer badge types when Enka documents them; never infer names from icon IDs.
    return type !== undefined && badgeTypes.includes(type) && value !== undefined ? [{ type, value }] : [];
  });
  const statusMessage = game.showStatusMessage ? publicText(social?.Desc, 160, account) : undefined;
  const profile: GameProfile = {
    gameId: game.id,
    displayName: (game.showNickname ? publicText(detail?.Nickname, 64, account) : undefined) || game.name,
    level: integer(detail?.Level) ?? null,
    characters,
    updatedAt,
    source: 'api',
    ...(title && { title }),
    ...(titleVi && { titleVi }),
    ...(statusMessage && { statusMessage }),
    ...(badges.length && { badges }),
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
  const [avatars, weapons, equipment, locs, property, titles] = await Promise.all([
    catalog('avatars'), catalog('weapons'), catalog('equipments'), catalog('locs'), catalog('property'), catalog('titles'),
  ]);
  return adaptZzz(raw, { avatars, weapons, equipment, locs, property, titles }, game, undefined, account);
}
