import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { defaultAppearance, defaultAvatar, loadAppearance, saveAppearance } from './appearance';
import { DesktopWindow, DocumentIcon } from './desktop-window';
import { Avatar, SettingsWindow, Wallpaper, useObjectUrl, useReducedMotion, useWallpaper } from './personalization';
import './styles.css';

const shortcuts = [
  { name: 'GitHub', href: 'https://github.com/eve2k', icon: '/github-mark.png', keywords: ['eve2k', 'profile'] },
  { name: 'Discord', href: 'https://discord.gg/cGdxUmAC4', icon: '/discord-mark.png', keywords: ['server', 'community', 'invite'] },
];
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const dateFormat = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long' });

function DesktopMark() {
  return (
    <span className="desktop-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function ShortcutLink({ shortcut, className, iconOnly = false }) {
  return (
    <a className={className} href={shortcut.href} target="_blank" rel="noopener noreferrer" title={iconOnly ? shortcut.name : undefined}>
      <span className="shortcut-icon" aria-hidden="true"><img src={shortcut.icon} alt="" width="64" height="64" /></span>
      <span className={iconOnly ? 'sr-only' : 'shortcut-label'}>{shortcut.name}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function BootScreen() {
  return (
    <main className="screen boot-screen" aria-label="Startup screen">
      <DesktopMark />
      <span className="loading-ring" aria-hidden="true" />
      <span className="sr-only" role="status">Starting portfolio…</span>
    </main>
  );
}

function LockScreen({ onContinue }) {
  return (
    <main className="screen lock-screen" aria-label="Lock screen">
      <Clock lockScreen />
      <button className="lock-button" onClick={onContinue} type="button">
        <span>Continue to sign in</span>
      </button>
    </main>
  );
}

function LoginScreen({ onLogin, loginRef, isSigningIn, avatarSrc }) {
  return (
    <main className="screen login-screen" aria-labelledby="login-title">
      <div className="login-content">
        <Avatar src={avatarSrc} />
        <h1 id="login-title">eve2k</h1>
        <button
          className="login-button"
          onClick={onLogin}
          ref={loginRef}
          type="button"
          disabled={isSigningIn}
          aria-busy={isSigningIn}
        >
          {isSigningIn && <span className="loading-ring" aria-hidden="true" />}
          {isSigningIn ? 'Signing in…' : 'Sign in'}
        </button>
        <span className="sr-only" role="status">{isSigningIn ? 'Signing in…' : ''}</span>
      </div>
    </main>
  );
}

function Clock({ lockScreen = false }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const updateClock = () => setNow(new Date());
    const timer = window.setInterval(updateClock, 1000);
    document.addEventListener('visibilitychange', updateClock);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updateClock);
    };
  }, []);

  return (
    <time className={lockScreen ? 'clock lock-clock' : 'clock taskbar-clock'} dateTime={now.toISOString()}>
      <span className="clock-time">{timeFormat.format(now)}</span>
      <span className="clock-date" lang="ja">{dateFormat.format(now)}</span>
    </time>
  );
}

function Taskbar({ onReturnToLogin, onOpenSettings, startButtonRef, avatarSrc, about }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchButtonRef = useRef(null);
  const searchRef = useRef(null);
  const panelRef = useRef(null);
  const filter = query.trim().toLowerCase();
  const visibleShortcuts = shortcuts.filter(({ name, keywords }) =>
    [name.toLowerCase(), ...keywords].some((term) => term.includes(filter)),
  );
  const showSettings = ['settings', 'wallpaper', 'picture', 'personalization'].some((term) => term.includes(filter));
  const showAbout = ['about me', 'profile', 'eve2k'].some((term) => term.includes(filter));

  useEffect(() => {
    if (!isOpen) return;

    const target = triggerRef.current === searchButtonRef.current ? searchRef.current : panelRef.current;
    target?.focus();
    function handleOutsidePointer(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [isOpen]);

  function handleKeyDown(event) {
    if (!isOpen || event.key !== 'Escape') return;
    event.preventDefault();
    triggerRef.current?.focus();
    setIsOpen(false);
  }

  function openPanel(event) {
    triggerRef.current = event.currentTarget;
    if (isOpen) {
      searchRef.current?.focus();
      return;
    }
    setQuery('');
    setIsOpen(true);
  }

  function handleBlur(event) {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  }

  return (
    <div className="taskbar" role="group" aria-label="Taskbar">
      <div className="taskbar-center" ref={containerRef} onBlur={handleBlur} onKeyDown={handleKeyDown}>
        <button
          aria-label="Start"
          aria-controls="start-panel"
          aria-expanded={isOpen}
          className="taskbar-button start-button"
          onClick={isOpen ? () => setIsOpen(false) : openPanel}
          ref={startButtonRef}
          title="Start"
          type="button"
        >
          <DesktopMark />
        </button>
        <button
          aria-label="Search"
          aria-controls="start-panel"
          aria-expanded={isOpen}
          className="taskbar-button search-button"
          onClick={openPanel}
          ref={searchButtonRef}
          type="button"
        >
          <span className="search-icon" aria-hidden="true" />
          <span className="search-button-label">Search</span>
        </button>
        {shortcuts.map((shortcut) => (
          <ShortcutLink key={shortcut.name} shortcut={shortcut} className="taskbar-button" iconOnly />
        ))}
        {about.status !== 'closed' && (
          <button
            type="button"
            className="taskbar-button running-app"
            aria-label="About Me"
            aria-pressed={about.status === 'open'}
            title={about.status === 'open' ? 'Minimize About Me' : 'Restore About Me'}
            ref={about.taskButtonRef}
            onClick={about.onToggle}
          >
            <DocumentIcon />
          </button>
        )}

        <div className="start-panel" id="start-panel" role="region" aria-label="Start panel" ref={panelRef} tabIndex={-1} hidden={!isOpen}>
          <div className="start-content">
            <label className="start-search">
              <span className="search-icon" aria-hidden="true" />
              <span className="sr-only">Search shortcuts</span>
              <input ref={searchRef} type="search" value={query} placeholder="Search shortcuts" onChange={(event) => setQuery(event.target.value)} />
            </label>
            <section className="start-apps" aria-labelledby="start-apps-title">
              <h2 id="start-apps-title">{filter ? 'Search results' : 'Pinned'}</h2>
              {visibleShortcuts.length > 0 || showSettings || showAbout ? (
                <div className="start-app-list">
                  {visibleShortcuts.map((shortcut) => (
                    <ShortcutLink key={shortcut.name} shortcut={shortcut} className="start-app" />
                  ))}
                  {showAbout && (
                    <button className="start-app about-app" type="button" onClick={() => {
                      setIsOpen(false);
                      about.onOpen();
                    }}>
                      <DocumentIcon />
                      About Me
                    </button>
                  )}
                  {showSettings && (
                    <button className="start-app settings-app" type="button" onClick={() => {
                      setIsOpen(false);
                      onOpenSettings();
                    }}>
                      <span className="settings-app-icon" aria-hidden="true">⚙</span>
                      Settings
                    </button>
                  )}
                </div>
              ) : <p role="status">No shortcuts found.</p>}
            </section>
          </div>
          <div className="start-footer">
            <div className="start-profile"><Avatar src={avatarSrc} small /><span>eve2k</span></div>
            <button className="start-action" onClick={onReturnToLogin} type="button">
              <span className="power-icon" aria-hidden="true" />
              Back to sign-in
            </button>
          </div>
        </div>
      </div>
      <Clock />
    </div>
  );
}

function AboutMe({ avatarSrc }) {
  return (
    <div className="about-document">
      <div className="about-profile">
        <Avatar src={avatarSrc} />
        <div>
          <p className="about-label">Personal portfolio</p>
          <h2>Hi, I’m eve2k.</h2>
        </div>
      </div>
      <p className="about-intro">Welcome to my portfolio. Find my public repositories on GitHub or join my server on Discord.</p>
      <div className="about-links">
        {shortcuts.map((shortcut) => (
          <ShortcutLink key={shortcut.name} shortcut={shortcut} className="about-link" />
        ))}
      </div>
    </div>
  );
}

function Desktop({ onReturnToLogin, headingRef, settings }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutStatus, setAboutStatus] = useState('closed');
  const startButtonRef = useRef(null);
  const areaRef = useRef(null);
  const aboutWindowRef = useRef(null);
  const aboutShortcutRef = useRef(null);
  const aboutTaskButtonRef = useRef(null);

  function closeSettings() {
    setSettingsOpen(false);
    startButtonRef.current?.focus();
  }

  function openAbout() {
    if (aboutStatus === 'open') aboutWindowRef.current?.focus({ preventScroll: true });
    setAboutStatus('open');
  }

  function minimizeAbout() {
    setAboutStatus('minimized');
    aboutTaskButtonRef.current?.focus();
  }

  function closeAbout() {
    setAboutStatus('closed');
    aboutShortcutRef.current?.focus();
  }

  return (
    <main className="screen desktop-screen" aria-labelledby="desktop-title">
      <div className="desktop-content" ref={areaRef}>
        <h1 className="sr-only" id="desktop-title" ref={headingRef} tabIndex={-1}>eve2k’s desktop</h1>
        {shortcuts.map((shortcut) => (
          <ShortcutLink key={shortcut.name} shortcut={shortcut} className="shortcut" />
        ))}
        <button className="shortcut about-shortcut" type="button" ref={aboutShortcutRef} onClick={openAbout}>
          <DocumentIcon />
          <span className="shortcut-label">About Me</span>
        </button>
        {aboutStatus !== 'closed' && (
          <DesktopWindow
            title="About Me"
            areaRef={areaRef}
            windowRef={aboutWindowRef}
            minimized={aboutStatus === 'minimized'}
            onMinimize={minimizeAbout}
            onClose={closeAbout}
          >
            <AboutMe avatarSrc={settings.avatarSrc} />
          </DesktopWindow>
        )}
      </div>
      <Taskbar
        onReturnToLogin={onReturnToLogin}
        onOpenSettings={() => setSettingsOpen(true)}
        startButtonRef={startButtonRef}
        avatarSrc={settings.avatarSrc}
        about={{
          status: aboutStatus,
          taskButtonRef: aboutTaskButtonRef,
          onOpen: openAbout,
          onToggle: aboutStatus === 'open' ? minimizeAbout : openAbout,
        }}
      />
      {settingsOpen && <SettingsWindow {...settings} onClose={closeSettings} />}
    </main>
  );
}

function App() {
  const [screen, setScreen] = useState('boot');
  const [preferences, setPreferences] = useState({});
  const [storageFailed, setStorageFailed] = useState(false);
  const loginRef = useRef(null);
  const headingRef = useRef(null);
  const shouldMoveFocus = useRef(false);
  const appearance = { ...defaultAppearance, ...preferences };
  const reducedMotion = useReducedMotion();
  const avatarSrc = useObjectUrl(appearance.avatar) || defaultAvatar;
  const wallpaper = useWallpaper(appearance.wallpaper, reducedMotion);

  useEffect(() => {
    let mounted = true;
    loadAppearance().then((saved) => {
      if (mounted) setPreferences((current) => ({ ...saved, ...current }));
    }).catch(() => {
      if (mounted) setStorageFailed(true);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const isBoot = screen === 'boot';
    if (!isBoot && screen !== 'signing-in') return;

    const duration = isBoot ? 950 : 650;
    const timer = window.setTimeout(() => {
      shouldMoveFocus.current = !isBoot;
      setScreen(isBoot ? 'lock' : 'desktop');
    }, reducedMotion ? 180 : duration);
    return () => window.clearTimeout(timer);
  }, [screen, reducedMotion]);

  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    const target = screen === 'desktop' ? headingRef.current : loginRef.current;
    target?.focus();
    shouldMoveFocus.current = false;
  }, [screen]);

  function changeScreen(nextScreen) {
    shouldMoveFocus.current = true;
    setScreen(nextScreen);
  }

  function updateAppearance(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
    saveAppearance(key, value).catch(() => setStorageFailed(true));
  }

  return (
    <div className="workspace">
      {screen === 'boot' && <BootScreen />}
      {screen !== 'boot' && <Wallpaper poster={wallpaper.poster} video={wallpaper.video} />}
      {screen === 'lock' && <LockScreen onContinue={() => changeScreen('login')} />}
      {(screen === 'login' || screen === 'signing-in') && (
        <LoginScreen onLogin={() => setScreen('signing-in')} loginRef={loginRef} isSigningIn={screen === 'signing-in'} avatarSrc={avatarSrc} />
      )}
      {screen === 'desktop' && (
        <Desktop
          onReturnToLogin={() => changeScreen('login')}
          headingRef={headingRef}
          settings={{ appearance, avatarSrc, wallpaper, reducedMotion, storageFailed, onUpdate: updateAppearance }}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
