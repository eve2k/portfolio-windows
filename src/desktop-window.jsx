import { useEffect, useRef, useState } from 'react';
import { AppIcon } from './apps/app-icon';
import { GlassSurface } from './components/ui/glass-surface';
import { Terminal } from './components/ui/terminal';
import { terminalUsername } from './data/terminal';
import { useWindowManager } from './window-manager';
import { frameLimits, moveFrame, windowMotionMs } from './window-state';
import './apps/games/zzz/zzz-window.css';

const resizeEdges = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

export function Window({ app, entry, layer, children }) {
  const { areaRef, focusedId, dispatch, exitWindow, reducedMotion } = useWindowManager();
  const { id, frame, maximized, status } = entry;
  const { title, icon } = app;
  const terminal = id === 'terminal';
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 767px)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 767px)');
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const interaction = useRef(null);
  const windowRef = useRef(null);

  useEffect(() => {
    if (status !== 'minimizing' && status !== 'closing') return;
    const finish = () => dispatch({ type: 'finish', id, status });
    if (reducedMotion) {
      finish();
      return;
    }
    const timer = window.setTimeout(finish, windowMotionMs);
    return () => window.clearTimeout(timer);
  }, [dispatch, id, reducedMotion, status]);

  function activate() {
    dispatch({ type: 'activate', id });
  }

  function startInteraction(event, edge) {
    if (maximized || event.button !== 0 || event.target.closest('button') || interaction.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    interaction.current = { frame, edge, x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    windowRef.current?.focus({ preventScroll: true });
  }

  function moveInteraction(event) {
    const start = interaction.current;
    if (start?.pointerId !== event.pointerId) return;
    const limits = frameLimits(areaRef.current);
    dispatch({
      type: 'frame', id,
      frame: moveFrame(start.frame, start.edge, event.clientX - start.x, event.clientY - start.y, limits),
    });
  }

  function stopInteraction(event) {
    if (interaction.current?.pointerId === event.pointerId) interaction.current = null;
  }

  function toggleMaximize() {
    dispatch({ type: 'maximize', id });
  }

  const position = maximized ? {} : { left: frame.x, top: frame.y, width: frame.width, height: frame.height };
  const titleBarProps = {
    className: 'window-titlebar',
    onPointerDown: event => startInteraction(event, 'move'),
    onDoubleClick: event => {
      if (!event.target.closest('button')) toggleMaximize();
    },
  };
  const content = <div className="window-content">{children}</div>;

  return (
    <article
      id={`${id}-window`}
      className={'desktop-window' + (maximized ? ' is-maximized' : '') + (terminal ? ' terminal-window' : '')}
      aria-labelledby={id + '-title'}
      role="dialog"
      aria-modal={mobile && id === focusedId ? true : undefined}
      data-active={id === focusedId}
      data-state={status}
      hidden={status === 'minimized' || (mobile && id !== focusedId)}
      inert={status !== 'open' || (mobile && id !== focusedId)}
      onKeyDown={event => {
        if (event.key !== 'Tab' || !mobile || id !== focusedId) return;
        const nodes = [...windowRef.current.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')].filter(node => !node.disabled && node.getClientRects().length);
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (!first) { event.preventDefault(); return; }
        if (event.shiftKey && (document.activeElement === first || document.activeElement === windowRef.current)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || document.activeElement === windowRef.current)) { event.preventDefault(); first.focus(); }
      }}
      onFocusCapture={activate}
      onPointerDownCapture={activate}
      onPointerMove={moveInteraction}
      onPointerUp={stopInteraction}
      onPointerCancel={stopInteraction}
      onLostPointerCapture={stopInteraction}
      ref={windowRef}
      style={{ ...position, zIndex: layer, '--window-motion': `${windowMotionMs}ms` }}
      tabIndex={-1}
    >
      {terminal ? (
        <Terminal className="h-full max-w-none p-0" username={terminalUsername} titleId={id + '-title'}
          headerProps={titleBarProps} actions={{
          close: () => exitWindow('close', id),
          minimize: mobile ? undefined : () => exitWindow('minimize', id),
          maximize: mobile ? undefined : toggleMaximize,
          maximized,
        }}>
          {content}
        </Terminal>
      ) : (
        <>
          <GlassSurface radius={maximized || mobile ? 0 : 22} />
          <header {...titleBarProps}>
            <button className="mobile-back" onClick={() => exitWindow('close', id)} aria-label="Back to home">← Back</button>
            <div className="window-title"><AppIcon icon={icon} /><span id={id + '-title'}>{title}</span></div>
            <div className="window-controls">
              <button type="button" aria-label={`Minimize ${title}`} title="Minimize" onClick={() => exitWindow('minimize', id)}>
                <span className="window-control-icon minimize-icon" aria-hidden="true" />
              </button>
              <button type="button" aria-label={`${maximized ? 'Restore' : 'Maximize'} ${title}`} title={maximized ? 'Restore' : 'Maximize'} onClick={toggleMaximize}>
                <span className={maximized ? 'window-control-icon restore-icon' : 'window-control-icon maximize-icon'} aria-hidden="true" />
              </button>
              <button type="button" className="window-close" aria-label={`Close ${title}`} title="Close" onClick={() => exitWindow('close', id)}>
                <span className="window-control-icon close-icon" aria-hidden="true">×</span>
              </button>
            </div>
          </header>
          {content}
        </>
      )}
      {!maximized && resizeEdges.map((edge) => (
        <span key={edge} className={`window-resize resize-${edge}`} aria-hidden="true" onPointerDown={(event) => startInteraction(event, edge)} />
      ))}
    </article>
  );
}
