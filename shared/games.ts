import type { GameConfig } from './game-profile.js';
import { zzzProfile } from './profiles/zzz.js';

export const games = [
  {
    id: 'zzz',
    name: 'Zenless Zone Zero',
    badge: 'ZZZ',
    accent: '#b7d557',
    envKey: 'ZZZ_UID',
    adapter: 'enka-zzz',
    enabled: true,
    showNickname: false,
    manualProfile: zzzProfile,
  },
] satisfies GameConfig[];
