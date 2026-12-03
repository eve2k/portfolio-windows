export interface GearItem {
  name: string;
  level: number | null;
  rarity?: string;
  rank?: number;
  slot?: number;
}

export interface Character {
  id: string;
  name: string;
  level: number | null;
  rarity: string | null;
  rank?: number;
  equipment: { weapon?: GearItem; gear: GearItem[] };
  stats?: Record<string, number | string>;
}

export interface GameProfile {
  gameId: string;
  displayName: string;
  level: number | null;
  server?: string;
  characters: Character[];
  updatedAt: string | null;
  source: 'api' | 'manual';
}

export interface GameConfig {
  id: string;
  name: string;
  badge: string;
  accent: string;
  envKey: string;
  adapter: string;
  enabled: boolean;
  showNickname: boolean;
  manualProfile: GameProfile;
}
