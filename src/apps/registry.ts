import { DocumentIcon, TerminalIcon, ZzzIcon } from './app-icon';
import { lazy } from 'react';
const Notepad = lazy(() => import('./notepad'));
const Terminal = lazy(() => import('./terminal'));
const Games = lazy(() => import('./games'));

export const appRegistry = [
  { id: 'terminal', title: 'Terminal', kind: 'window', icon: TerminalIcon, component: Terminal, pinned: true },
  { id: 'notepad', title: 'Notepad', kind: 'window', icon: DocumentIcon, component: Notepad, pinned: true, size: { width: 760, height: 520 } },
  { id: 'games', title: 'Zenless Zone Zero', kind: 'window', icon: ZzzIcon, component: Games, pinned: true, size: { width: 860, height: 580 } },
  { id: 'github', title: 'GitHub', kind: 'link', icon: '/icons/github-mark.png', href: 'https://github.com/eve2k', pinned: true },
  { id: 'discord', title: 'Discord', kind: 'link', icon: '/icons/discord-mark.png', href: 'https://discord.gg/cGdxUmAC4', pinned: true },
] as const;

export const pinnedApps = appRegistry.filter(({ pinned }) => pinned);
