import { useLayoutEffect, useRef, useState } from 'react';

const resizeEdges = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function frameLimits(area) {
  return {
    width: area.clientWidth,
    height: area.clientHeight,
    minWidth: Math.min(310, area.clientWidth),
    minHeight: Math.min(200, area.clientHeight),
  };
}

function fitFrame(frame, limits) {
  const width = clamp(frame.width, limits.minWidth, limits.width);
  const height = clamp(frame.height, limits.minHeight, limits.height);
  return {
    x: clamp(frame.x, 0, limits.width - width),
    y: clamp(frame.y, 0, limits.height - height),
    width,
    height,
  };
}

function initialFrame(limits, size) {
  const width = clamp(limits.width - 20, limits.minWidth, Math.min(size.width, limits.width));
  const height = clamp(limits.height - 20, limits.minHeight, Math.min(size.height, limits.height));
  return fitFrame({
    x: Math.round((limits.width - width) / 2) + (size.offsetX || 0),
    y: Math.round((limits.height - height) / 2) + (size.offsetY || 0),
    width,
    height,
  }, limits);
}

function resizeFrame(frame, edge, dx, dy, limits) {
  const right = frame.x + frame.width;
  const bottom = frame.y + frame.height;
  const x = edge.includes('w') ? clamp(frame.x + dx, 0, right - limits.minWidth) : frame.x;
  const y = edge.includes('n') ? clamp(frame.y + dy, 0, bottom - limits.minHeight) : frame.y;
  const nextRight = edge.includes('e') ? clamp(right + dx, x + limits.minWidth, limits.width) : right;
  const nextBottom = edge.includes('s') ? clamp(bottom + dy, y + limits.minHeight, limits.height) : bottom;
  return { x, y, width: nextRight - x, height: nextBottom - y };
}

export function DocumentIcon() {
  return <span className="document-icon" aria-hidden="true"><span /></span>;
}

export function SettingsIcon() {
  return <span className="settings-app-icon" aria-hidden="true">⚙</span>;
}

const defaultSize = { width: 550, height: 355 };

export function DesktopWindow({
  id, title, Icon = DocumentIcon, size = defaultSize, areaRef, active, layer, minimized,
  closeOnEscape, onActivate, onMinimize, onClose, children,
}) {
  const [frame, setFrame] = useState(null);
  const [maximized, setMaximized] = useState(false);
  const interaction = useRef(null);
  const windowRef = useRef(null);
  const isVisible = Boolean(frame) && !minimized;

  useLayoutEffect(() => {
    const area = areaRef.current;
    function updateFrame() {
      const limits = frameLimits(area);
      setFrame((current) => current ? fitFrame(current, limits) : initialFrame(limits, size));
    }

    updateFrame();
    const observer = new ResizeObserver(updateFrame);
    observer.observe(area);
    return () => observer.disconnect();
  }, [areaRef, size]);

  useLayoutEffect(() => {
    if (isVisible) windowRef.current?.focus({ preventScroll: true });
  }, [isVisible]);

  function startInteraction(event, edge) {
    if (maximized || event.button !== 0 || event.target.closest('button') || interaction.current) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    interaction.current = { frame, edge, x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    windowRef.current?.focus({ preventScroll: true });
  }

  function moveInteraction(event) {
    const active = interaction.current;
    if (active?.pointerId !== event.pointerId) return;

    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    const limits = frameLimits(areaRef.current);
    const { frame: start } = active;
    const next = active.edge === 'move'
      ? { ...start, x: start.x + dx, y: start.y + dy }
      : resizeFrame(start, active.edge, dx, dy, limits);
    setFrame(fitFrame(next, limits));
  }

  function stopInteraction(event) {
    if (interaction.current?.pointerId === event.pointerId) interaction.current = null;
  }

  const position = frame && !maximized ? { left: frame.x, top: frame.y, width: frame.width, height: frame.height } : {};

  return (
    <article
      id={id}
      className={maximized ? 'desktop-window is-maximized' : 'desktop-window'}
      aria-label={title}
      role="dialog"
      data-active={active}
      hidden={!isVisible}
      onFocusCapture={onActivate}
      onPointerDownCapture={onActivate}
      onPointerMove={moveInteraction}
      onPointerUp={stopInteraction}
      onPointerCancel={stopInteraction}
      onLostPointerCapture={stopInteraction}
      onKeyDown={(event) => {
        if (closeOnEscape && event.key === 'Escape') onClose();
      }}
      ref={windowRef}
      style={{ ...position, zIndex: layer }}
      tabIndex={-1}
    >
      <header
        className="window-titlebar"
        onPointerDown={(event) => startInteraction(event, 'move')}
        onDoubleClick={(event) => {
          if (!event.target.closest('button')) setMaximized((current) => !current);
        }}
      >
        <div className="window-title"><Icon /><span>{title}</span></div>
        <div className="window-controls">
          <button type="button" aria-label={`Minimize ${title}`} title="Minimize" onClick={onMinimize}>
            <span className="window-control-icon minimize-icon" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`${maximized ? 'Restore' : 'Maximize'} ${title}`}
            title={maximized ? 'Restore' : 'Maximize'}
            onClick={() => setMaximized((current) => !current)}
          >
            <span className={maximized ? 'window-control-icon restore-icon' : 'window-control-icon maximize-icon'} aria-hidden="true" />
          </button>
          <button type="button" className="window-close" aria-label={`Close ${title}`} title="Close" onClick={onClose}>
            <span className="window-control-icon close-icon" aria-hidden="true">×</span>
          </button>
        </div>
      </header>
      <div className="window-content">{children}</div>
      {!maximized && resizeEdges.map((edge) => (
        <span
          key={edge}
          className={`window-resize resize-${edge}`}
          aria-hidden="true"
          onPointerDown={(event) => startInteraction(event, edge)}
        />
      ))}
    </article>
  );
}
