export interface DiscStat {
  name: string;
  nameVi?: string;
  value: number;
  percent?: boolean;
  increases?: number;
}

export interface GearItem {
  name: string;
  nameVi?: string;
  level: number | null;
  rarity?: string;
  rank?: number;
  slot?: number;
  modification?: number;
  mainStat?: DiscStat;
  subStats?: DiscStat[];
}

export interface Character {
  id: string;
  agentId?: number;
  name: string;
  nameVi?: string;
  level: number | null;
  rarity: string | null;
  rank?: number;
  promotion?: number;
  coreSkill?: number;
  skills?: { index: number; level: number }[];
  equipment: { weapon?: GearItem; gear: GearItem[] };
}

export interface GameProfile {
  gameId: string;
  displayName: string;
  level: number | null;
  title?: string;
  titleVi?: string;
  statusMessage?: string;
  badges?: { type: number; value: number }[];
  characters: Character[];
  updatedAt: string | null;
  source: 'api' | 'manual';
}

export interface GameConfig {
  id: string;
  name: string;
  badge: string;
  themeId: string;
  envKey: string;
  adapter: string;
  enabled: boolean;
  showNickname?: boolean;
  showStatusMessage?: boolean;
  manualProfile: GameProfile;
}
