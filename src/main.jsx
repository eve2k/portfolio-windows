import { dictionary } from './data/i18n';
import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { defaultAppearance, defaultAvatar, loadAppearance, saveAppearance } from './appearance';
import { Clock, Desktop, DesktopMark } from './desktop-shell';
import { Avatar, Wallpaper, useObjectUrl, useReducedMotion, useWallpaper } from './personalization';
import './styles.css';
import { Preferences, usePreferences } from './preferences';
import { wallpapers } from './data/wallpapers';

function BootScreen({ onSkip }) {
  const { values } = usePreferences();
  const text = dictionary[values.language];
  return (
    <main className="screen boot-screen" aria-label="Startup screen">
      <DesktopMark />
      <span className="loading-ring" aria-hidden="true" />
      <span className="sr-only" role="status">{text.loading}</span>
      <button className="login-button" onClick={onSkip}>{text.skip}</button>
    </main>
  );
}

function LockScreen({ onContinue }) {
  return (
    <main className="screen lock-screen" aria-label="Lock screen">
      <Clock lockScreen />
      <button className="lock-button" onClick={onContinue} type="button">
        <span>Continue to sign in</span>
      </button>
    </main>
  );
}

function LoginScreen({ onLogin, loginRef, isSigningIn, avatarSrc }) {
  return (
    <main className="screen login-screen" aria-labelledby="login-title">
      <div className="login-content">
        <Avatar src={avatarSrc} />
        <h1 id="login-title">eve2k</h1>
        <button
          className="login-button"
          onClick={onLogin}
          ref={loginRef}
          type="button"
          disabled={isSigningIn}
          aria-busy={isSigningIn}
        >
          {isSigningIn && <span className="loading-ring" aria-hidden="true" />}
          {isSigningIn ? 'Signing in…' : 'Sign in'}
        </button>
        <span className="sr-only" role="status">{isSigningIn ? 'Signing in…' : ''}</span>
      </div>
    </main>
  );
}

function App() {
  const [screen, setScreen] = useState('boot');
  const [preferences, setPreferences] = useState({});
  const [storageFailed, setStorageFailed] = useState(false);
  const loginRef = useRef(null);
  const headingRef = useRef(null);
  const musicAudioRef = useRef(null);
  const shouldMoveFocus = useRef(false);
  const appearance = { ...defaultAppearance, ...preferences };
  const systemReducedMotion = useReducedMotion();
  const { values } = usePreferences();
  const reducedMotion = systemReducedMotion || !values.animations;
  const avatarSrc = useObjectUrl(appearance.avatar) || defaultAvatar;
  const customWallpaper = useWallpaper(appearance.wallpaper, reducedMotion);
  const preset = wallpapers.find(item => item.id === values.wallpaper);
  const wallpaper = appearance.wallpaper.asset ? customWallpaper : { isVideo: Boolean(preset.video), poster: preset.poster, video: !reducedMotion && appearance.wallpaper.animated ? preset.video : undefined };

  useEffect(() => {
    let mounted = true;
    loadAppearance().then((saved) => {
      if (mounted) setPreferences((current) => ({ ...saved, ...current }));
    }).catch(() => {
      if (mounted) setStorageFailed(true);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (screen === 'boot') {
      const image = new Image();
      const done = () => { shouldMoveFocus.current = true; setScreen(current => current === 'boot' ? 'lock' : current); };
      const timer = window.setTimeout(done, 1500);
      image.onload = done;
      image.onerror = done;
      image.src = wallpaper.poster;
      if (image.complete) done();
      return () => { clearTimeout(timer); image.onload = null; image.onerror = null; };
    }
    if (screen !== 'signing-in') return;
    const timer = window.setTimeout(() => { shouldMoveFocus.current = true; setScreen('desktop'); }, reducedMotion ? 180 : 650);
    return () => clearTimeout(timer);
  }, [screen, reducedMotion, wallpaper.poster]);

  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    const target = screen === 'desktop' ? headingRef.current : loginRef.current;
    target?.focus();
    shouldMoveFocus.current = false;
  }, [screen]);

  function changeScreen(nextScreen) {
    shouldMoveFocus.current = true;
    setScreen(nextScreen);
  }

  function signIn() {
    setScreen('signing-in');
  }

  function updateAppearance(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
    saveAppearance(key, value).catch(() => setStorageFailed(true));
  }

  return (
    <div className="workspace">
      <audio ref={musicAudioRef} preload="metadata" />
      {screen === 'boot' && <BootScreen onSkip={() => changeScreen('lock')} />}
      {screen !== 'boot' && <Wallpaper poster={wallpaper.poster} video={wallpaper.video} />}
      {screen === 'lock' && <LockScreen onContinue={() => changeScreen('login')} />}
      {(screen === 'login' || screen === 'signing-in') && (
        <LoginScreen onLogin={signIn} loginRef={loginRef} isSigningIn={screen === 'signing-in'} avatarSrc={avatarSrc} />
      )}
      {screen === 'desktop' && (
        <Desktop
          onReturnToLogin={() => changeScreen('login')}
          onRestart={() => changeScreen('boot')}
          headingRef={headingRef}
          musicAudioRef={musicAudioRef}
          settings={{ appearance, avatarSrc, wallpaper, reducedMotion, storageFailed, onUpdate: updateAppearance }}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><Preferences><App /></Preferences></StrictMode>);
