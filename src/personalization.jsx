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

function LiveWallpaper() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <video
      className={isPlaying ? 'wallpaper-video is-playing' : 'wallpaper-video'}
      src="/wallpapers/camellya-wallpaper.mp4"
      autoPlay
      loop
      muted
      playsInline
      onPlaying={() => setIsPlaying(true)}
      onError={() => setIsPlaying(false)}
    />
  );
}

export function Wallpaper({ posterRef, animated }) {
  return (
    <div className="wallpaper-media" aria-hidden="true">
      <img ref={posterRef} src="/wallpapers/camellya-wallpaper.webp"
        srcSet="/wallpapers/wallpaper-640.webp 640w, /wallpapers/wallpaper-1024.webp 1024w, /wallpapers/camellya-wallpaper.webp 1600w"
        sizes="100vw" alt="" fetchPriority="high" />
      {animated && <LiveWallpaper />}
    </div>
  );
}
