import type { GameConfig } from './game-profile.js';
import { zzzProfile } from './profiles/zzz.js';

export const games = [
  {
    id: 'zzz',
    name: 'Zenless Zone Zero',
    badge: 'ZZZ',
    themeId: 'zzz',
    envKey: 'ZZZ_UID',
    adapter: 'enka-zzz',
    enabled: true,
    showNickname: false,
    showStatusMessage: false,
    manualProfile: zzzProfile,
  },
] satisfies GameConfig[];
