export function DocumentIcon() {
  return <span className="document-icon" aria-hidden="true"><span /></span>;
}

export function SettingsIcon() {
  return <span className="settings-app-icon" aria-hidden="true">⚙</span>;
}

export function TerminalIcon() {
  return <span className="terminal-app-icon" aria-hidden="true">›_</span>;
}

export function GamesIcon() {
  return (
    <svg className="games-app-icon" viewBox="0 0 28 24" width="28" height="24" fill="none" aria-hidden="true">
      <path d="M8 5h12c3 0 4.5 2 5 5l1 6c.5 3-2.5 4.5-4.5 2.5L18 15H10l-3.5 3.5C4.5 20.5 1.5 19 2 16l1-6c.5-3 2-5 5-5Z" fill="currentColor" />
      <path d="M9 8v5m-2.5-2.5h5" stroke="var(--panel-raised)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="19" cy="9" r="1.1" fill="var(--panel-raised)" />
      <circle cx="21.5" cy="11.5" r="1.1" fill="var(--panel-raised)" />
    </svg>
  );
}

export function AppIcon({ icon: Icon }) {
  return typeof Icon === 'string'
    ? <span className="shortcut-icon" aria-hidden="true"><img src={Icon} alt="" width="64" height="64" /></span>
    : <Icon />;
}

export function AppLink({ app, className, iconOnly = false, selected, onClick }) {
  return (
    <a className={className} href={app.href} target="_blank" rel="noopener noreferrer" title={iconOnly ? app.title : undefined} data-selected={selected} onClick={onClick}>
      <AppIcon icon={app.icon} />
      <span className={iconOnly ? 'sr-only' : 'shortcut-label'}>{app.title}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
