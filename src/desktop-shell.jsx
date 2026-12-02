import { Calendar } from './calendar';
import { dictionary } from './data/i18n';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AppIcon, AppLink } from './apps/app-icon';
import { appRegistry, externalApps, pinnedApps } from './apps/registry';
import { Window } from './desktop-window';
import { MusicPlayer } from './music-player';
import { usePreferences } from './preferences';
import { projects, skills, commands } from './data/content';
import { Avatar } from './personalization';
import { useWindowManager, WindowManager } from './window-manager';

export function DesktopMark() {
  return <span className="desktop-mark" aria-hidden="true"><span /><span /><span /></span>;
}

export function Clock({ lockScreen = false }) {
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
  return <div className="clock-container" ref={clockRef} onKeyDown={event => { if (event.key === 'Escape' && calendarOpen) { event.preventDefault(); setCalendarOpen(false); clockButton.current?.focus(); } }}>
    <button className="clock-trigger" ref={clockButton} aria-label={text.calendar} aria-expanded={calendarOpen} aria-controls="calendar-popover" onClick={() => setCalendarOpen(!calendarOpen)}>{clock}</button>
    {calendarOpen && <section id="calendar-popover" aria-label={text.calendar}><Calendar locale={locale} now={now} text={text} /></section>}
  </div>;

}

function Taskbar({ onReturnToLogin, onRestart, avatarSrc }) {
  const { values, update } = usePreferences();
  const text = dictionary[values.language];
  const { windows, focusedId, openApp, exitWindow } = useWindowManager();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeResult, setActiveResult] = useState(0);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
  const filter = query.trim().toLowerCase();
  const visibleApps = filter
    ? appRegistry.filter(({ title, keywords }) => [title.toLowerCase(), ...keywords].some((term) => term.includes(filter)))
    : pinnedApps;

  const results = [
    ...appRegistry.map(app => ({ group: 'Apps', title: app.title, app: app.id, href: app.href })),
    ...projects.map(project => ({ group: 'Projects', title: project.title, app: 'projects', request: { project: project.id } })),
    ...Object.values(skills).flat().map(skill => ({ group: 'Skills', title: skill, app: 'skills', request: { skill } })),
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
    <div className="taskbar" role="group" aria-label="Taskbar">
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
          const action = !entry ? 'Open' : active ? 'Minimize' : entry.status !== 'open' ? 'Restore' : 'Switch to';
          return (
            <button
              key={app.id}
              id={`${app.id}-task-button`}
              type="button"
              className={entry ? 'taskbar-button running-app' : 'taskbar-button'}
              aria-label={app.title}
              aria-controls={entry ? `${app.id}-window` : undefined}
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
            <section hidden={Boolean(filter)} className="start-apps"  aria-labelledby="start-apps-title">
              <h2 id="start-apps-title">{filter ? text.results : text.pinned}</h2>
              {visibleApps.length ? (
                <div className="start-app-list">
                  {visibleApps.map((app) => app.kind === 'link' ? (
                    <AppLink key={app.id} app={app} className="start-app" onClick={() => setIsOpen(false)} />
                  ) : (
                    <button key={app.id} className="start-app" type="button" onClick={() => { setIsOpen(false); openApp(app.id); }}>
                      <AppIcon icon={app.icon} />{text[app.id] || app.title}
                    </button>
                  ))}
                </div>
              ) : <p role="status">No apps found.</p>}
            </section>
          </div>
          <div className="start-footer">
            <div className="start-profile"><Avatar src={avatarSrc} small /><span>eve2k</span></div>
            <div className="start-power"><label className="sr-only" htmlFor="start-language">Language</label><select id="start-language" value={values.language} onChange={event => update('language', event.target.value)}><option value="en">English</option><option value="vi">Tiếng Việt</option></select>
              <button className="start-action" onClick={onRestart} type="button"><span className="power-icon" aria-hidden="true" />{text.restart}</button>
              <button className="start-action" onClick={onReturnToLogin} type="button">{text.signout}</button>
            </div>
          </div>
        </div>
      </div>
      <Clock />
    </div>
  );
}

function DesktopContextMenu({ origin, areaRef, onDismiss, onRefresh }) {
  const { openApp } = useWindowManager();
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

  function launch(id) {
    onDismiss();
    openApp(id);
  }

  return (
    <div
      ref={menuRef}
      className="desktop-context"
      role="region"
      aria-label="Desktop context menu"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onDismiss();
      }}
    >
      <button type="button" onClick={() => launch('settings')}>Change wallpaper</button>
      <button type="button" onClick={() => launch('terminal')}>Open Terminal</button>
      <button type="button" onClick={onRefresh}>Refresh</button>
      <button type="button" onClick={() => launch('about')}>About this site</button>
    </div>
  );
}

function DesktopSurface({ onReturnToLogin, onRestart, headingRef, settings, musicAudioRef }) {
  const { values } = usePreferences();
  const text = dictionary[values.language];
  const { areaRef, windows, focusedId, openApp, exitWindow } = useWindowManager();
  const [selectedId, setSelectedId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [iconRevision, setIconRevision] = useState(0);

  function showContextMenu(x, y, target) {
    const area = areaRef.current.getBoundingClientRect();
    setContextMenu({ x: x - area.left, y: y - area.top, target });
  }

  function handleKeyDown(event) {
    if (event.defaultPrevented) return;
    if ((event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) && areaRef.current.contains(event.target) && !event.target.closest('.desktop-window, .music-widget, .desktop-context')) {
      event.preventDefault();
      const bounds = event.target.getBoundingClientRect();
      showContextMenu(bounds.left, bounds.bottom, event.target);
      return;
    }
    if (event.key !== 'Escape') return;
    if (contextMenu) {
      event.preventDefault();
      setContextMenu(null);
      contextMenu.target?.focus({ preventScroll: true });
    } else if (appRegistry.some((app) => app.id === focusedId && app.dialog)) {
      event.preventDefault();
      exitWindow('close', focusedId);
    }
  }

  return (
    <main className="screen desktop-screen" aria-labelledby="desktop-title" onKeyDown={handleKeyDown}>
      <div
        className="desktop-content"
        ref={areaRef}
        onPointerDown={(event) => {
          if (!event.target.closest('.shortcut, .desktop-window, .desktop-context, .music-widget')) setSelectedId(null);
        }}
        onContextMenu={(event) => {
          if (event.target.closest('.desktop-window, .music-widget, .desktop-context')) return;
          event.preventDefault();
          showContextMenu(event.clientX, event.clientY, event.target.closest('.shortcut') ?? headingRef.current);
        }}
      >
        <h1 className="sr-only" id="desktop-title" ref={headingRef} tabIndex={-1}>eve2k’s desktop</h1>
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
                if (event.detail === 0) openApp(app.id);
              }}
              onDoubleClick={() => openApp(app.id)}
            >
              <AppIcon icon={app.icon} /><span className="shortcut-label">{text[app.id] || app.title}</span>
            </button>
          ))}
        </div>
        <MusicPlayer audioRef={musicAudioRef} />
        {appRegistry.map((app) => {
          if (app.kind !== 'window') return null;
          const index = windows.findIndex(({ id }) => id === app.id);
          if (index < 0) return null;
          const entry = windows[index];
          const Content = app.component;
          return (
            <Window key={entry.id} app={app} entry={entry} layer={index + 1}>
              <Content {...settings} request={entry.request} links={externalApps} openApp={openApp} />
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
              headingRef.current?.focus({ preventScroll: true });
            }}
          />
        )}
      </div>
      <Taskbar onReturnToLogin={onReturnToLogin} onRestart={onRestart} avatarSrc={settings.avatarSrc} />
    </main>
  );
}

export function Desktop(props) {
  return (
    <WindowManager reducedMotion={props.settings.reducedMotion}>
      <DesktopSurface {...props} />
    </WindowManager>
  );
}
