import { DocumentIcon, EndingEIcon, ExplorerIcon, TerminalIcon, ZzzIcon } from './app-icon';
import { lazy } from 'react';
const Notepad = lazy(() => import('./notepad'));
const Terminal = lazy(() => import('./terminal'));
const Games = lazy(() => import('./games'));
const Drive = lazy(() => import('./drive'));
const driveApp = { id: 'drive', title: 'Explorer', kind: 'window', icon: ExplorerIcon, component: Drive, pinned: true, size: { width: 820, height: 580 } } as const;

export const appRegistry = [
  ...(import.meta.env.VITE_DRIVE_ENABLED === 'true' ? [driveApp] : []),
  { id: 'github', title: 'GitHub', kind: 'link', icon: '/icons/github-mark.png', href: 'https://github.com/eve2k', pinned: true },
  { id: 'discord', title: 'Discord', kind: 'link', icon: '/icons/discord-mark.png', href: 'https://discord.gg/cGdxUmAC4', pinned: true },
  { id: 'games', title: 'Zenless Zone Zero', kind: 'window', icon: ZzzIcon, component: Games, pinned: true, size: { width: 860, height: 580 } },
  { id: 'terminal', title: 'Terminal', kind: 'window', icon: TerminalIcon, component: Terminal, pinned: true },
  { id: 'ending-e', title: 'Ending E', kind: 'window', icon: EndingEIcon, load: () => import('./ending-e/EndingEShell'), pinned: true, size: { width: 860, height: 580 } },
  { id: 'notepad', title: 'Notepad', kind: 'window', icon: DocumentIcon, component: Notepad, pinned: true, size: { width: 760, height: 520 } },
] as const;

export const pinnedApps = appRegistry.filter(({ pinned }) => pinned);
