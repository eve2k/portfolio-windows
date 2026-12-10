import { useEffect, useRef } from 'react';

const excluded = '.desktop-window, .taskbar, .start-panel, .shortcut, .desktop-context, .desktop-music, button, a, input, textarea, select, summary, label, [contenteditable]';

export function DesktopRipple() {
  const layer = useRef(null);

  useEffect(() => {
    const overlay = layer.current;
    const ripples = new Map();

    function remove(ripple) {
      window.clearTimeout(ripples.get(ripple));
      ripples.delete(ripple);
      ripple.remove();
    }

    function splash(event) {
      const target = event.target;
      if (event.button !== 0 || !(target instanceof Element) ||
          !target.closest('.desktop-screen') || target.closest(excluded)) return;
      if (ripples.size >= 6) remove(ripples.keys().next().value);
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      overlay.append(ripple);
      ripples.set(ripple, window.setTimeout(() => remove(ripple), 1200));
    }

    window.addEventListener('pointerdown', splash, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', splash, true);
      for (const ripple of ripples.keys()) remove(ripple);
    };
  }, []);

  return <div className="ripple-layer" ref={layer} aria-hidden="true" />;
}
