import { DocumentIcon, ProjectsIcon, SettingsIcon, TerminalIcon } from './app-icon';
import { AboutMe, Projects, Terminal, Skills, Resume, Contact, Settings } from './portfolio-apps';

export const appRegistry = [
  ...[['skills', 'Skills', Skills], ['resume', 'Resume', Resume], ['contact', 'Contact', Contact]].map(([id, title, component]) => ({ id, title, component, kind: 'window', icon: DocumentIcon, pinned: true, keywords: [id] })),
  { id: 'projects', title: 'Projects', kind: 'window', icon: ProjectsIcon, component: Projects, pinned: true, keywords: ['portfolio', 'repositories'] },
  { id: 'terminal', title: 'Terminal', kind: 'window', icon: TerminalIcon, component: Terminal, pinned: true, keywords: ['shell', 'command'] },
  { id: 'about', title: 'About Me', kind: 'window', icon: DocumentIcon, component: AboutMe, pinned: true, keywords: ['profile', 'eve2k', 'site'] },
  { id: 'github', title: 'GitHub', kind: 'link', icon: '/github-mark.png', href: 'https://github.com/eve2k', pinned: true, keywords: ['eve2k', 'profile'] },
  { id: 'discord', title: 'Discord', kind: 'link', icon: '/discord-mark.png', href: 'https://discord.gg/cGdxUmAC4', pinned: true, keywords: ['server', 'community', 'invite'] },
  {
    id: 'settings', title: 'Settings', kind: 'window', icon: SettingsIcon, component: Settings,
    pinned: true, dialog: true, size: { width: 690, height: 460 }, keywords: ['wallpaper', 'picture', 'personalization'],
  },
] as const;

export const pinnedApps = appRegistry.filter(({ pinned }) => pinned);
export const externalApps = appRegistry.filter(({ kind }) => kind === 'link');
