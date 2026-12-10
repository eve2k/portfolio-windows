import { useEffect, useRef } from 'react';

const count = 14;
const petals = Array.from({ length: count }, (_, index) => {
  const spread = factor => (index * 0.61803398875 * factor) % 1;
  return {
    left: `${((index + spread(1)) / count) * 100}%`,
    '--drift': `${-60 + spread(3) * 120}px`,
    '--scale': 0.7 + spread(11) * 0.8,
    animationDuration: `${14 + spread(5) * 14}s`,
    animationDelay: `${-spread(7) * 26}s`,
  };
});

export function Petals() {
  const layer = useRef(null);
  useEffect(() => {
    const element = layer.current;
    const sync = () => { element.dataset.paused = String(document.hidden); };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  return <div className="petals" ref={layer} aria-hidden="true">
    {petals.map(style => <span key={style.left} className="petal" style={style} />)}
  </div>;
}
