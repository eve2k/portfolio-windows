export function EndingEIcon() {
  return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="10" fill="#e5e0d0" stroke="#29281f" />
    <path d="M12 5l7 7-7 7-7-7z" fill="none" stroke="#29281f" />
    <path d="M12 9v6m-3-3h6" stroke="#29281f" />
  </svg>;
}

export function DocumentIcon() {
  return <span className="document-icon" aria-hidden="true"><span /></span>;
}

export function ExplorerIcon() {
  return (
    <span className="explorer-app-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48" focusable="false">
        <path d="M5 13a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v3H5z" fill="#a9854d" />
        <path d="M5 20a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#d9bc82" />
        <path d="M5 20a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3" fill="none" stroke="#f0dcae" />
        <path d="M34 37c-3.2 1.8-7.4 2.2-11.5 1" fill="none" stroke="var(--moss)" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M29 38.4l-.6-2.6 2 1.2zM24.6 38.6l-.4-2.4 1.8 1z" fill="var(--moss)" />
        <circle cx="34" cy="30" r="6.2" fill="var(--accent)" />
        <path d="M34 26.8c2.2 0 3.3 1.5 3.3 3 0 1.9-1.6 3.2-3.5 3.2-2.1 0-3.4-1.5-3.4-3.2"
          fill="none" stroke="#7d111a" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </span>
  );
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
