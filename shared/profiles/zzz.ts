import type { GameProfile } from '../game-profile.js';

export const zzzProfile: GameProfile = {
  gameId: 'zzz',
  displayName: '[TÊN HỒ SƠ]',
  level: null,
  updatedAt: null,
  source: 'manual',
  characters: [
    {
      id: 'example-1',
      name: '[TÊN]',
      level: null,
      rarity: 'S',
      equipment: { weapon: { name: '[TÊN VŨ KHÍ]', level: null }, gear: [] },
    },
    {
      id: 'example-2',
      name: '[TÊN]',
      level: null,
      rarity: 'A',
      equipment: { gear: [{ name: '[TÊN BỘ TRANG BỊ]', level: null, slot: 1 }] },
    },
  ],
};
