import { Calendar } from './calendar';
import { dictionary } from './data/i18n';
import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AppIcon, AppLink } from './apps/app-icon';
import { appRegistry, pinnedApps } from './apps/registry';
import { Window } from './desktop-window';
import { usePreferences } from './preferences';
import { commands } from './data/terminal';
import { Avatar } from './personalization';
import { useWindowManager, WindowManager } from './window-manager';
import { GlassSurface } from './components/ui/glass-surface';
import { MusicControls, useMusicPlayer } from './desktop-music';

function DesktopMark() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
    <path d="M3 14c0-4 4-8 9-8s9 4 9 8c0 3-4 5-9 5s-9-2-9-5Z" />
    <path d="M7 14c0-2 2-5 5-5s5 3 5 5-2 2.5-5 2.5S7 16 7 14Z" />
    <path d="M11 13h2" strokeLinecap="round" />
  </svg>;
}

export function Clock({ lockScreen = false, visitCount }) {
  const { values } = usePreferences();
  const locale = values.language === 'vi' ? 'vi-VN' : 'en-GB';
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'long' });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const clockRef = useRef(null);
  const clockButton = useRef(null);
  const text = dictionary[values.language];
  useEffect(() => {
    if (!calendarOpen) return;
    const close = event => { if (!clockRef.current?.contains(event.target)) setCalendarOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [calendarOpen]);
  const timeFormat = new Intl.DateTimeFormat(values.language === 'vi' ? 'vi-VN' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: values.hour12 });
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

  const clock = <time className={lockScreen ? 'clock lock-clock' : 'clock taskbar-clock'} dateTime={now.toISOString()}>
    <span className="clock-time">{timeFormat.format(now)}</span><span className="clock-date">{dateFormat.format(now)}</span>
  </time>;
  if (lockScreen) return clock;
  const count = visitCount === undefined ? '—' : new Intl.NumberFormat(locale).format(visitCount);
  const visitsLabel = text.visits;
  return <div className="clock-container" ref={clockRef} onKeyDown={event => { if (event.key === 'Escape' && calendarOpen) { event.preventDefault(); setCalendarOpen(false); clockButton.current?.focus(); } }}>
    <button className="clock-trigger" ref={clockButton} aria-label={text.calendar} aria-describedby="taskbar-visits" aria-expanded={calendarOpen} aria-controls="calendar-popover" onClick={() => setCalendarOpen(!calendarOpen)}>
      <span className="taskbar-visits" title={`${visitsLabel}: ${count}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="9" cy="8" r="3" /><path d="M3 19v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M17 5.2a3 3 0 0 1 0 5.6M18 13.2a4 4 0 0 1 3 3.8v2" />
        </svg>
        <span id="taskbar-visits"><span className="sr-only">{visitsLabel}: </span>{count}</span>
      </span>
      {clock}
    </button>
    {calendarOpen && <section id="calendar-popover" aria-label={text.calendar}>
      <Calendar locale={locale} now={now} text={text}>
        <footer className="calendar-visits"><span>{visitsLabel}</span><strong>{count}</strong></footer>
      </Calendar>
    </section>}
  </div>;

}

function TaskbarMusic({ language, music }) {
  const label = language === 'vi' ? 'Nhạc' : 'Music';
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    const mobile = window.matchMedia('(max-width: 767px)');
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', dismiss);
    mobile.addEventListener('change', close);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      mobile.removeEventListener('change', close);
    };
  }, [open]);

  return <div className="taskbar-music" ref={container} onKeyDown={event => {
    if (!open || event.key !== 'Escape') return;
    event.stopPropagation();
    setOpen(false);
    trigger.current.focus();
  }}>
    <button ref={trigger} type="button" className="clock-trigger taskbar-music-trigger" aria-label={label} title={label}
      aria-expanded={open} aria-controls="taskbar-music" data-playing={music.playing} onClick={() => setOpen(!open)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M9 18V5l11-2v13M9 18c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2Zm11-2c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2Z" />
      </svg>
    </button>
    <section id="taskbar-music" className="calendar-panel music-panel" aria-label={label} hidden={!open}>
      <MusicControls language={language} music={music} />
    </section>
  </div>;
}

function Taskbar({ onReturnToLogin, avatarSrc, visitCount, music }) {
  const { values, update } = usePreferences();
  const text = dictionary[values.language];
  const { windows, focusedId, openApp, exitWindow } = useWindowManager();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeResult, setActiveResult] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const dockRef = useRef(null);
  const hideTimer = useRef(null);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
  const filter = query.trim().toLowerCase();
  const results = [
    ...appRegistry.map(app => ({ group: 'Apps', title: app.title, app: app.id, href: app.href })),
    ...commands.map(command => ({ group: 'Commands', title: command, app: 'terminal', request: { command } })),
  ].filter(item => filter && item.title.toLowerCase().includes(filter));
  function choose(result) {
    setIsOpen(false);
    if (result.href) window.open(result.href, '_blank', 'noopener,noreferrer');
    else openApp(result.app, { ...result.request });
  }

  useEffect(() => {
    if (!isOpen) return;
    searchRef.current?.focus({ preventScroll: true });
    function handleOutsidePointer(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [isOpen]);

  useEffect(() => {
    if (!values.autoHideTaskbar) {
      setRevealed(false);
      return;
    }
    function dismiss(event) {
      if (dockRef.current?.contains(event.target)) return;
      clearTimeout(hideTimer.current);
      setRevealed(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => {
      clearTimeout(hideTimer.current);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, [values.autoHideTaskbar]);

  function reveal() {
    clearTimeout(hideTimer.current);
    setRevealed(true);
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

  return (
    <div className="taskbar-dock" ref={dockRef} data-autohide={values.autoHideTaskbar} data-revealed={revealed}
      onPointerEnter={event => {
        if (values.autoHideTaskbar && event.pointerType !== 'touch') reveal();
      }}
      onPointerLeave={event => {
        if (!values.autoHideTaskbar || event.pointerType === 'touch') return;
        clearTimeout(hideTimer.current);
        hideTimer.current = window.setTimeout(() => setRevealed(false), 400);
      }}>
      {values.autoHideTaskbar && <button type="button" className="taskbar-edge" aria-label={text.showTaskbar} aria-controls="desktop-taskbar"
        onClick={event => {
          reveal();
          if (event.detail === 0) document.getElementById('start-button')?.focus({ preventScroll: true });
        }} />}
      <div id="desktop-taskbar" className="taskbar" role="group" aria-label="Taskbar">
      <GlassSurface radius={26} />
      <div
        className="taskbar-center"
        ref={containerRef}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
        }}
        onKeyDown={(event) => {
          if (!isOpen || event.key !== 'Escape') return;
          event.preventDefault();
          triggerRef.current?.focus();
          setIsOpen(false);
        }}
      >
        <button aria-label={text.start} aria-controls="start-panel" aria-expanded={isOpen} className="taskbar-button start-button" onClick={isOpen ? () => setIsOpen(false) : openPanel} id="start-button" title="Start" type="button">
          <DesktopMark />
        </button>
        <button aria-label="Search" aria-controls="start-panel" aria-expanded={isOpen} className="taskbar-button search-button" onClick={openPanel} type="button">
          <span className="search-icon" aria-hidden="true" /><span className="search-button-label">{text.search}</span>
        </button>
        {appRegistry.map((app) => {
          if (app.kind === 'link') return app.id === 'github' ? <AppLink key={app.id} app={app} className="taskbar-button" iconOnly onClick={() => setIsOpen(false)} /> : null;

          const entry = windows.find(({ id, status }) => id === app.id && status !== 'closing');
          if (!entry) return null;
          const active = focusedId === app.id;
          const action = active ? 'Minimize' : entry.status !== 'open' ? 'Restore' : 'Switch to';
          return (
            <button
              key={app.id}
              id={`${app.id}-task-button`}
              type="button"
              className="taskbar-button running-app"
              aria-label={app.title}
              aria-controls={`${app.id}-window`}
              aria-pressed={active}
              title={`${action} ${app.title}`}
              onClick={() => {
                setIsOpen(false);
                if (active) exitWindow('minimize', app.id);
                else openApp(app.id);
              }}
            >
              <AppIcon icon={app.icon} />
            </button>
          );
        })}

        <div className="start-panel" id="start-panel" role="region" aria-label="Start menu" hidden={!isOpen}>
          {isOpen && <GlassSurface radius={28} />}
          <div className="start-content">
            <label className="start-search">
              <span className="search-icon" aria-hidden="true" />
              <span className="sr-only">Search apps</span>
              <input ref={searchRef} type="search" value={query} placeholder={text.search} onChange={(event) => { setQuery(event.target.value); setActiveResult(0); }}
                role="combobox" aria-expanded={Boolean(filter)} aria-controls="search-results" aria-activedescendant={results[activeResult] ? 'search-result-' + activeResult : undefined}
                onKeyDown={event => {
                  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setActiveResult(index => results.length ? (index + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length : 0); }
                  if (event.key === 'Enter' && results[activeResult]) { event.preventDefault(); choose(results[activeResult]); }
                }} />
            </label>
            {filter && <div id="search-results" role="listbox" aria-label="Search results">{results.map((result, index) => <div key={result.group + result.title}>{index === 0 || results[index - 1].group !== result.group ? <h3>{result.group}</h3> : null}<button id={'search-result-' + index} role="option" aria-selected={activeResult === index} onClick={() => choose(result)}>{result.title}</button></div>)}{!results.length && <p>No results found.</p>}</div>}
            <section hidden={Boolean(filter)} className="start-apps" aria-labelledby="start-apps-title">
              <h2 id="start-apps-title">{text.pinned}</h2>
              <div className="start-app-list">
                {pinnedApps.map((app) => app.kind === 'link' ? (
                  <AppLink key={app.id} app={app} className="start-app" onClick={() => setIsOpen(false)} />
                ) : (
                  <button key={app.id} className="start-app" type="button" onClick={() => { setIsOpen(false); openApp(app.id); }}>
                    <AppIcon icon={app.icon} />{text[app.id] || app.title}
                  </button>
                ))}
              </div>
            </section>
          </div>
          <div className="start-footer">
            <div className="start-profile"><Avatar src={avatarSrc} small /><span>eve2k</span></div>
            <button className="start-action" type="button" aria-pressed={values.autoHideTaskbar}
              onClick={() => update('autoHideTaskbar', !values.autoHideTaskbar)}>{text.autoHideTaskbar}</button>
            <button className="start-action" onClick={onReturnToLogin} type="button">{text.signout}</button>
          </div>
        </div>
      </div>
      <div className="taskbar-status">
        <TaskbarMusic language={values.language} music={music} />
        <Clock visitCount={visitCount} />
      </div>
      </div>
    </div>
  );
}

function DesktopContextMenu({ origin, areaRef, onDismiss, onRefresh }) {
  const { openApp } = useWindowManager();
  const { values, update } = usePreferences();
  const text = dictionary[values.language];
  const menuRef = useRef(null);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    const area = areaRef.current;
    menu.style.left = `${Math.max(0, Math.min(origin.x, area.clientWidth - menu.offsetWidth))}px`;
    menu.style.top = `${Math.max(0, Math.min(origin.y, area.clientHeight - menu.offsetHeight))}px`;
    menu.querySelector('button')?.focus({ preventScroll: true });
  }, [areaRef, origin]);

  useEffect(() => {
    function handleOutsidePointer(event) {
      if (!menuRef.current?.contains(event.target)) onDismiss();
    }
    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [onDismiss]);

  function launch(id, request) {
    onDismiss();
    openApp(id, request);
  }

  return (
    <div
      ref={menuRef}
      className="desktop-context"
      role="menu"
      aria-label="Desktop context menu"
      onKeyDown={event => {
        const items = [...event.currentTarget.querySelectorAll('[role^="menuitem"]')];
        const index = items.indexOf(document.activeElement);
        let next;
        if (event.key === 'ArrowDown') next = (index + 1) % items.length;
        if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = items.length - 1;
        if (next !== undefined) { event.preventDefault(); items[next].focus(); }
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onDismiss();
      }}
    >
      <GlassSurface radius={16} />
      <button role="menuitem" type="button" onClick={() => launch('terminal')}>Open Terminal</button>
      <button role="menuitemcheckbox" type="button" aria-checked={values.autoHideTaskbar}
        onClick={() => {
          update('autoHideTaskbar', !values.autoHideTaskbar);
          onDismiss();
          origin.target?.focus({ preventScroll: true });
        }}>{text.autoHideTaskbar}{values.autoHideTaskbar && <span aria-hidden="true"> ✓</span>}</button>
      <button role="menuitem" type="button" onClick={onRefresh}>Refresh</button>
      <button role="menuitem" type="button" onClick={() => launch('notepad', { note: 'intro' })}>About this site</button>
    </div>
  );
}

const endingELoadText = {
  en: { loading: 'Loading Ending E…', error: 'Ending E could not load.', retry: 'Retry', reload: 'Reload page' },
  vi: { loading: 'Đang tải Ending E…', error: 'Không thể tải Ending E.', retry: 'Thử lại', reload: 'Tải lại trang' },
};

class EndingELoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { text, retry, children } = this.props;
    if (!this.state.failed) return children;
    return <div>
      <p role="alert">{text.error}</p>
      <button type="button" onClick={retry}>{text.retry}</button>
      <button type="button" onClick={() => window.location.reload()}>{text.reload}</button>
    </div>;
  }
}

function EndingEWindowContent({ load, ...props }) {
  const [attempt, setAttempt] = useState(() => ({ id: 0, Content: lazy(load) }));
  const text = endingELoadText[props.language];
  const { Content } = attempt;
  return <EndingELoadBoundary key={attempt.id} text={text}
    retry={() => setAttempt(current => ({ id: current.id + 1, Content: lazy(load) }))}>
    <Suspense fallback={<p role="status">{text.loading}</p>}>
      <Content {...props} />
    </Suspense>
  </EndingELoadBoundary>;
}

function DesktopSurface({ onReturnToLogin, desktopRef, avatarSrc, visitCount, reducedMotion }) {
  const { values } = usePreferences();
  const text = dictionary[values.language];
  const { areaRef, windows, openApp, focusedId, exitWindow } = useWindowManager();
  const music = useMusicPlayer();
  const [selectedId, setSelectedId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [iconRevision, setIconRevision] = useState(0);

  function showContextMenu(x, y, target) {
    const area = areaRef.current.getBoundingClientRect();
    setContextMenu({ x: x - area.left, y: y - area.top, target });
  }

  function handleKeyDown(event) {
    if (event.defaultPrevented) return;
    const desktopFocused = event.target === desktopRef.current;
    if ((event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) &&
        (desktopFocused || areaRef.current.contains(event.target)) &&
        !event.target.closest('.desktop-window, .desktop-context')) {
      event.preventDefault();
      const bounds = event.target.getBoundingClientRect();
      showContextMenu(bounds.left, desktopFocused ? bounds.top : bounds.bottom, event.target);
      return;
    }
    if (event.key !== 'Escape') return;
    if (contextMenu) {
      event.preventDefault();
      setContextMenu(null);
      contextMenu.target?.focus({ preventScroll: true });
    }
  }

  return (
    <main className="screen desktop-screen" id="main-content" ref={desktopRef} tabIndex={-1} aria-label="eve2k’s desktop" onKeyDown={handleKeyDown}>
      <div
        className="desktop-content"
        ref={areaRef}
        onPointerDown={(event) => {
          if (!event.target.closest('.shortcut, .desktop-window, .desktop-context, .desktop-music')) setSelectedId(null);
        }}
        onContextMenu={(event) => {
          if (event.target.closest('.desktop-window, .desktop-context, .desktop-music')) return;
          event.preventDefault();
          showContextMenu(event.clientX, event.clientY, event.target.closest('.shortcut') ?? desktopRef.current);
        }}
      >
        <div key={iconRevision} className="desktop-shortcuts" role="group" aria-label="Desktop icons">
          {pinnedApps.map((app) => app.kind === 'link' ? (
            <AppLink
              key={app.id} app={app} className="shortcut" selected={selectedId === app.id}
              onClick={(event) => {
                setSelectedId(app.id);
                if (event.detail === 1) event.preventDefault();
              }}
            />
          ) : (
            <button
              key={app.id}
              className="shortcut"
              type="button"
              data-selected={selectedId === app.id}
              aria-pressed={selectedId === app.id}
              onClick={(event) => {
                setSelectedId(app.id);
                if (event.detail === 0 || window.matchMedia('(max-width: 767px)').matches) openApp(app.id);
              }}
              onDoubleClick={() => openApp(app.id)}
            >
              <AppIcon icon={app.icon} /><span className="shortcut-label">{text[app.id] || app.title}</span>
            </button>
          ))}
        </div>
        <section className="desktop-music music-panel" aria-label={values.language === 'vi' ? 'Nhạc' : 'Music'}>
          <MusicControls language={values.language} music={music} desktop reducedMotion={reducedMotion} />
        </section>
        {music.element}
        {appRegistry.map((app) => {
          if (app.kind !== 'window') return null;
          const index = windows.findIndex(({ id }) => id === app.id);
          if (index < 0) return null;
          const entry = windows[index];
          const Content = app.component;
          return (
            <Window key={app.id === 'ending-e' ? `${entry.id}-${entry.openVersion ?? 0}` : entry.id} app={app} entry={entry} layer={index + 1}>
              {app.id === 'ending-e' ? entry.status !== 'closing' && (
                <EndingEWindowContent load={app.load} status={entry.status} maximized={entry.maximized}
                  foreground={focusedId === entry.id} language={values.language} reducedMotion={reducedMotion}
                  close={() => exitWindow('close', entry.id)} acquireAudio={music.acquireAudio} />
              ) : (
                <Suspense fallback={<p role="status">Loading app…</p>}>
                  <Content request={entry.request} openApp={openApp} />
                </Suspense>
              )}
            </Window>
          );
        })}
        {contextMenu && (
          <DesktopContextMenu
            origin={contextMenu}
            areaRef={areaRef}
            onDismiss={() => setContextMenu(null)}
            onRefresh={() => {
              setContextMenu(null);
              setSelectedId(null);
              setIconRevision((revision) => revision + 1);
              desktopRef.current?.focus({ preventScroll: true });
            }}
          />
        )}
      </div>
      <Taskbar onReturnToLogin={onReturnToLogin} avatarSrc={avatarSrc} visitCount={visitCount} music={music} />
    </main>
  );
}

export function Desktop({ reducedMotion, ...props }) {
  return (
    <WindowManager reducedMotion={reducedMotion}>
      <DesktopSurface {...props} reducedMotion={reducedMotion} />
    </WindowManager>
  );
}
