import type { GameProfile } from '../game-profile.js';

export const zzzProfile: GameProfile = {
  gameId: 'zzz',
  displayName: 'Zenless Zone Zero',
  level: null,
  title: 'Example showcase',
  titleVi: 'Hồ sơ trưng bày mẫu',
  updatedAt: '2026-12-03T14:24:52Z',
  source: 'manual',
  characters: [
    {
      id: 'example-1',
      name: 'Sample Agent A',
      nameVi: 'Agent mẫu A',
      level: null,
      rarity: 'S',
      equipment: { weapon: { name: 'Sample W-Engine', nameVi: 'W-Engine mẫu', level: null }, gear: [] },
    },
    {
      id: 'example-2',
      name: 'Sample Agent B',
      nameVi: 'Agent mẫu B',
      level: null,
      rarity: 'A',
      equipment: { gear: [
        { name: 'Sample Set', nameVi: 'Bộ Đĩa mẫu', level: null, slot: 1 },
        { name: 'Sample Set', nameVi: 'Bộ Đĩa mẫu', level: null, slot: 2 },
      ] },
    },
  ],
};
