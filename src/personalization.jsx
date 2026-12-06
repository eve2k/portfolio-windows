import { lazy, Suspense, useEffect, useState } from 'react';
import { defaultPoster } from './appearance';

const Topography = lazy(() => import('./components/topography/Topography'));

export function useObjectUrl(file) {
  const [resource, setResource] = useState(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setResource({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return resource?.file === file ? resource?.url : undefined;
}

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

function LiveWallpaper({ src }) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <video
      className={isPlaying ? 'wallpaper-video is-playing' : 'wallpaper-video'}
      src={src}
      autoPlay
      loop
      muted
      playsInline
      onPlaying={() => setIsPlaying(true)}
      onError={() => setIsPlaying(false)}
    />
  );
}

export function Wallpaper({ poster, video, interactive, posterRef }) {
  return (
    <div className="wallpaper-media" aria-hidden="true">
      <img ref={posterRef} src={poster} srcSet={poster === defaultPoster ? '/wallpapers/wallpaper-640.webp 640w, /wallpapers/wallpaper-1024.webp 1024w, /wallpapers/camellya-wallpaper.webp 1600w' : undefined} sizes="100vw" alt="" fetchPriority="high" />
      {video && <LiveWallpaper key={video} src={video} />}
      {interactive && (
        <Suspense fallback={null}>
          <Topography color="#91a7ff" speed={0.08} morph={0.05} lineWidth={1.45} depthOfField={0} fog={0.24}
            brightness={1.08} glow={0.18} intro={false} dpr={Math.min(window.devicePixelRatio || 1, 1.5)} />
        </Suspense>
      )}
    </div>
  );
}

export function useWallpaper(wallpaper, reducedMotion) {
  const assetUrl = useObjectUrl(wallpaper.asset?.file);
  const posterUrl = useObjectUrl(wallpaper.asset?.poster);
  const isVideo = Boolean(wallpaper.asset?.poster);
  const poster = (isVideo ? posterUrl : assetUrl) || defaultPoster;
  return { poster, video: isVideo && wallpaper.animated && !reducedMotion ? assetUrl : undefined };
}
