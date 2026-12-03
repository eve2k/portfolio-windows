import type { GameConfig } from './game-profile';
import { zzzProfile } from './profiles/zzz';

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
