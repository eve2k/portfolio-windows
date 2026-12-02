import { useEffect, useRef, useState } from 'react';
import { defaultAppearance, defaultPoster, defaultVideo, readAsset } from './appearance';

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

export function Wallpaper({ poster, video }) {
  return (
    <div className="wallpaper-media" aria-hidden="true">
      <img src={poster} alt="" fetchPriority="high" />
      {video && <LiveWallpaper key={video} src={video} />}
    </div>
  );
}

export function useWallpaper(wallpaper, reducedMotion) {
  const assetUrl = useObjectUrl(wallpaper.asset?.file);
  const posterUrl = useObjectUrl(wallpaper.asset?.poster);
  const isVideo = !wallpaper.asset || Boolean(wallpaper.asset.poster);
  const poster = (isVideo ? posterUrl : assetUrl) || defaultPoster;
  const source = wallpaper.asset ? assetUrl : defaultVideo;

  return { isVideo, poster, video: isVideo && wallpaper.animated && !reducedMotion ? source : undefined };
}

function FilePicker({ name, accept, disabled, onSelect }) {
  return (
    <label className="settings-button settings-file">
      {name}
      <input
        className="sr-only"
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={(event) => {
          const [file] = event.currentTarget.files;
          event.currentTarget.value = '';
          if (file) onSelect(file);
        }}
      />
    </label>
  );
}

export function SettingsWindow({ appearance, avatarSrc, wallpaper, reducedMotion, storageFailed, onUpdate, onClose }) {
  const dialogRef = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, []);

  async function selectFile(key, file) {
    setPending(true);
    setError('');
    try {
      const asset = await readAsset(file, key === 'wallpaper');
      onUpdate(key, key === 'wallpaper' ? { asset, animated: Boolean(asset.poster) } : asset.file);
    } catch {
      setError(key === 'wallpaper'
        ? 'This file could not be opened. Choose an image, MP4, or WebM video.'
        : 'This file could not be opened. Choose a supported image.');
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog className="settings-window" ref={dialogRef} aria-labelledby="settings-title" onClose={onClose}>
      <header className="settings-header">
        <h2 id="settings-title">Settings</h2>
        <button className="settings-close" type="button" aria-label="Close Settings" onClick={() => dialogRef.current.close()}>×</button>
      </header>
      <div className="settings-body">
        <section className="settings-card" aria-labelledby="wallpaper-title">
          <div className="settings-wallpaper-preview"><img src={wallpaper.poster} alt="" /></div>
          <div className="settings-card-body">
            <h3 id="wallpaper-title">Wallpaper</h3>
            <p className="settings-filename">{appearance.wallpaper.asset?.file.name || 'Camellya'}</p>
            {wallpaper.isVideo && (
              <label className="settings-motion">
                <input
                  type="checkbox"
                  checked={appearance.wallpaper.animated}
                  disabled={pending}
                  onChange={(event) => onUpdate('wallpaper', { ...appearance.wallpaper, animated: event.target.checked })}
                />
                Animate wallpaper
              </label>
            )}
            {wallpaper.isVideo && appearance.wallpaper.animated && reducedMotion && (
              <p className="settings-note">Your device’s reduced-motion setting keeps the wallpaper still.</p>
            )}
            <div className="settings-actions">
              <FilePicker name="Choose wallpaper" accept="image/*,video/mp4,video/webm" disabled={pending} onSelect={(file) => selectFile('wallpaper', file)} />
              <button className="settings-button" type="button" disabled={pending} onClick={() => onUpdate('wallpaper', defaultAppearance.wallpaper)}>Reset wallpaper</button>
            </div>
          </div>
        </section>
        <section className="settings-card" aria-labelledby="avatar-title">
          <div className="settings-avatar-preview"><Avatar src={avatarSrc} /></div>
          <div className="settings-card-body">
            <h3 id="avatar-title">User picture</h3>
            <p className="settings-filename">{appearance.avatar?.name || 'Camellya'}</p>
            <div className="settings-actions">
              <FilePicker name="Choose picture" accept="image/*" disabled={pending} onSelect={(file) => selectFile('avatar', file)} />
              <button className="settings-button" type="button" disabled={pending} onClick={() => onUpdate('avatar', null)}>Reset picture</button>
            </div>
          </div>
        </section>
        <p className="settings-note" role="status">
          {error || (pending ? 'Reading file…' : storageFailed ? 'Your browser could not save these changes for next time.' : 'Changes are saved in this browser.')}
        </p>
      </div>
    </dialog>
  );
}
