export function DocumentIcon() {
  return <span className="document-icon" aria-hidden="true"><span /></span>;
}

export function SettingsIcon() {
  return <span className="settings-app-icon" aria-hidden="true">⚙</span>;
}

export function TerminalIcon() {
  return <span className="terminal-app-icon" aria-hidden="true">›_</span>;
}

export function ZzzIcon() {
  return <img className="zzz-app-icon" src="/icons/zenless-zone-zero.webp" alt="" width="128" height="128" />;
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
