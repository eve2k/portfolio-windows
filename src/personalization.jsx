import { useEffect, useState } from 'react';

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  return reducedMotion;
}

export function Avatar({ src, small = false }) {
  return <img className={small ? 'avatar avatar-small' : 'avatar'} src={src} alt="" />;
}

export function Wallpaper({ posterRef }) {
  return (
    <div className="wallpaper-media" aria-hidden="true">
      <img ref={posterRef} src="/wallpapers/thorn-garden-1600.webp"
        srcSet="/wallpapers/thorn-garden-640.webp 640w, /wallpapers/thorn-garden-1024.webp 1024w, /wallpapers/thorn-garden-1600.webp 1600w, /wallpapers/thorn-garden-2560.webp 2560w"
        sizes="100vw" alt="" fetchPriority="high" />
    </div>
  );
}
