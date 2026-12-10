import { useEffect, useRef } from 'react';

export function Ripples() {
  const layer = useRef(null);

  useEffect(() => {
    const overlay = layer.current;
    const workspace = overlay.parentElement;
    function splash(event) {
      if (event.button !== 0 || !event.isPrimary) return;
      if (overlay.childElementCount >= 6) overlay.firstElementChild.remove();
      const ring = document.createElement('span');
      ring.style.left = `${event.clientX}px`;
      ring.style.top = `${event.clientY}px`;
      ring.addEventListener('animationend', () => ring.remove(), { once: true });
      overlay.append(ring);
    }
    workspace.addEventListener('pointerdown', splash, { capture: true, passive: true });
    return () => workspace.removeEventListener('pointerdown', splash, true);
  }, []);

  return <div className="pointer-ripples" ref={layer} aria-hidden="true" />;
}
