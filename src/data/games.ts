import { games } from '../../shared/games.js';

export const enabledGames = games.filter(game => game.enabled);
