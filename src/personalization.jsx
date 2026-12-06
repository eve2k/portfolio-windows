import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { defaultPoster } from './appearance';

const Topography = lazy(() => import('./components/topography/Topography'));
const MatrixTrail = lazy(() => import('./components/MatrixTrail'));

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

const wallpaperFadeMs = 480;

function WallpaperLayer({ layer, incoming, ready, posterRef, onReady }) {
  const { poster, video, interactive, matrix, matrixAnimated } = layer;
  return (
    <div className="wallpaper-layer" data-incoming={incoming} data-ready={ready} data-matrix={matrix}>
      <img ref={posterRef} src={poster} srcSet={poster === defaultPoster ? '/wallpapers/wallpaper-640.webp 640w, /wallpapers/wallpaper-1024.webp 1024w, /wallpapers/camellya-wallpaper.webp 1600w' : undefined} sizes="100vw" alt="" fetchPriority="high"
        onLoad={onReady} onError={onReady} />
      {video && <LiveWallpaper key={video} src={video} />}
      {matrix && <Suspense fallback={null}><MatrixTrail animated={matrixAnimated} /></Suspense>}
      {interactive && (
        <Suspense fallback={null}>
          <Topography color="#91a7ff" speed={0.08} morph={0.05} lineWidth={1.45} depthOfField={0} fog={0.24}
            brightness={1.08} glow={0.18} intro={false} dpr={Math.min(window.devicePixelRatio || 1, 1.5)} />
        </Suspense>
      )}
    </div>
  );
}

export function Wallpaper({ poster, video, interactive, posterRef, matrix, matrixAnimated, animateChanges }) {
  const current = useMemo(() => ({ poster, video, interactive, matrix, matrixAnimated }),
    [poster, video, interactive, matrix, matrixAnimated]);
  const [shown, setShown] = useState(current);
  const [loaded, setLoaded] = useState(null);
  const pending = animateChanges && shown.poster !== current.poster;
  const ready = loaded === current;

  useEffect(() => {
    if (!pending) {
      setShown(current);
      return;
    }
    if (!ready) return;
    const timer = window.setTimeout(() => setShown(current), wallpaperFadeMs);
    return () => window.clearTimeout(timer);
  }, [current, pending, ready]);

  const layers = pending ? [shown, current] : [current];
  return (
    <div className="wallpaper-media" aria-hidden="true" style={{ '--wallpaper-fade': `${wallpaperFadeMs}ms` }}>
      {layers.map((layer, index) => (
        <WallpaperLayer key={layer.poster} layer={layer} incoming={index === 1} ready={index === 1 && ready}
          posterRef={layer === current ? posterRef : undefined}
          onReady={index === 1 ? () => setLoaded(layer) : undefined} />
      ))}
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
