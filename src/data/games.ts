import { games } from '../../shared/games.js';

export const enabledGames = games.filter(game => game.enabled).map(game => ({
  ...game,
  publicInGameName: game.id === 'zzz' ? 'HiiragiUtena' : undefined,
}));
