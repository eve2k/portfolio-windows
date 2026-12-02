import { useEffect, useRef } from 'react';
import { AppIcon } from './apps/app-icon';
import { useWindowManager } from './window-manager';
import { frameLimits, moveFrame, windowMotionMs } from './window-state';

const resizeEdges = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

export function Window({ app, entry, layer, children }) {
  const { areaRef, focusedId, dispatch, exitWindow, reducedMotion } = useWindowManager();
  const { id, frame, maximized, status } = entry;
  const { title, icon, dialog } = app;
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

  return (
    <article
      id={`${id}-window`}
      className={maximized ? 'desktop-window is-maximized' : 'desktop-window'}
      aria-label={title}
      role={dialog ? 'dialog' : 'region'}
      data-active={id === focusedId}
      data-state={status}
      hidden={status === 'minimized'}
      inert={status !== 'open'}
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
      <header
        className="window-titlebar"
        onPointerDown={(event) => startInteraction(event, 'move')}
        onDoubleClick={(event) => {
          if (!event.target.closest('button')) toggleMaximize();
        }}
      >
        <div className="window-title"><AppIcon icon={icon} /><span>{title}</span></div>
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
      <div className="window-content">{children}</div>
      {!maximized && resizeEdges.map((edge) => (
        <span key={edge} className={`window-resize resize-${edge}`} aria-hidden="true" onPointerDown={(event) => startInteraction(event, edge)} />
      ))}
    </article>
  );
}
