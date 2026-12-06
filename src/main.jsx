import { SimpleView } from './simple-view';
import { dictionary } from './data/i18n';
import { lazy, StrictMode, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { defaultAppearance, defaultAvatar, loadAppearance, saveAppearance } from './appearance';
import { Clock, Desktop } from './desktop-shell';
import { startMusic } from './music-player';
import { disposeSpectrum } from './audio-spectrum';
import { useSoundEffects } from './sound-effects';
import { Avatar, Wallpaper, useObjectUrl, useReducedMotion, useWallpaper } from './personalization';
import './styles.css';
import { Preferences, usePreferences } from './preferences';
import { wallpapers } from './data/wallpapers';
import { defaults } from './data/settings';
import { GlassSurface } from './components/ui/glass-surface';

const TerminalDemo = lazy(() => import('./components/terminal-demo'));

function BootScreen() {
  const { values } = usePreferences();
  const text = dictionary[values.language];
  return (
    <main id="main-content" tabIndex={-1} className="screen boot-screen" aria-label="Startup screen">
      <span className="loading-ring" aria-hidden="true" />
      <span className="sr-only" role="status">{text.loading}</span>
    </main>
  );
}

function LockScreen({ onContinue }) {
  return (
    <main id="main-content" tabIndex={-1} className="screen lock-screen" aria-label="Lock screen">
      <Clock lockScreen />
      <div className="lock-action">
        <GlassSurface radius={22} />
        <button className="lock-button" onClick={onContinue} type="button">Continue to sign in</button>
      </div>
    </main>
  );
}

function LoginScreen({ onLogin, loginRef, isSigningIn, avatarSrc }) {
  return (
    <main id="main-content" tabIndex={-1} className="screen login-screen" aria-labelledby="login-title">
      <div className="login-content">
        <GlassSurface radius={32} />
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
  const posterRef = useRef(null);
  const loginRef = useRef(null);
  const headingRef = useRef(null);
  const musicAudioRef = useRef(null);
  const playSound = useSoundEffects();
  const shouldMoveFocus = useRef(false);
  const appearance = { ...defaultAppearance, ...preferences };
  const systemReducedMotion = useReducedMotion();
  const { values } = usePreferences();
  const reducedMotion = systemReducedMotion || !values.animations;
  const avatarSrc = useObjectUrl(appearance.avatar) || defaultAvatar;
  const customWallpaper = useWallpaper(appearance.wallpaper, reducedMotion);
  const preset = wallpapers.find(item => item.id === values.wallpaper);
  const topography = !appearance.wallpaper.asset && preset.id === 'topography';
  const glassTheme = topography || values.theme === 'midnight' ? 'dark' : 'light';
  const wallpaper = appearance.wallpaper.asset ? customWallpaper : { poster: preset.poster, video: !reducedMotion && appearance.wallpaper.animated ? preset.video : undefined };

  useEffect(() => {
    let mounted = true;
    loadAppearance().then((saved) => {
      if (mounted) setPreferences((current) => ({ ...saved, ...current }));
    }).catch(() => { /* Keep the default appearance if storage is unavailable. */ });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const audio = musicAudioRef.current;
    return () => {
      audio?.pause();
      queueMicrotask(() => {
        if (audio && !audio.isConnected) disposeSpectrum(audio);
      });
    };
  }, []);

  useEffect(() => {
    const poster = posterRef.current;
    if (screen !== 'boot' || !poster) return;

    const finish = () => setScreen(current => current === 'boot' ? 'lock' : current);
    const minimum = window.setTimeout(() => {
      if (poster.complete) finish();
      else {
        poster.addEventListener('load', finish);
        poster.addEventListener('error', finish);
      }
    }, 750);
    const maximum = window.setTimeout(finish, 1500);
    return () => {
      clearTimeout(minimum);
      clearTimeout(maximum);
      poster.removeEventListener('load', finish);
      poster.removeEventListener('error', finish);
    };
  }, [screen]);

  useEffect(() => {
    if (screen !== 'signing-in') return;
    const timer = window.setTimeout(() => { shouldMoveFocus.current = true; setScreen('desktop'); }, reducedMotion ? 180 : 650);
    return () => clearTimeout(timer);
  }, [screen, reducedMotion]);

  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    const target = screen === 'desktop' ? headingRef.current : loginRef.current;
    target?.focus();
    shouldMoveFocus.current = false;
  }, [screen]);

  function changeScreen(nextScreen) {
    if (screen === 'desktop') musicAudioRef.current.pause();
    shouldMoveFocus.current = true;
    setScreen(nextScreen);
  }

  function signIn() {
    playSound('dot');
    startMusic(musicAudioRef.current);
    setScreen('signing-in');
  }

  function updateAppearance(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
    saveAppearance(key, value).catch(() => { /* The appearance still updates for this session. */ });
  }

  const query = new URLSearchParams(window.location.search);
  if (query.get('simple') === '1') return <SimpleView />;
  if (query.get('terminal-demo') === '1') {
    return <Suspense fallback={null}><TerminalDemo enableSound={values.soundEffects} /></Suspense>;
  }

  return (
    <div className="workspace" data-wallpaper={topography ? 'topography' : undefined} data-glass-theme={glassTheme}
      style={values.accent !== defaults.accent ? { '--desktop-accent': values.accent } : undefined}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <audio ref={musicAudioRef} preload="metadata" />
      {screen === 'boot' && <BootScreen />}
      <Wallpaper poster={wallpaper.poster} posterRef={posterRef} video={screen === 'boot' ? undefined : wallpaper.video}
        interactive={topography && screen !== 'boot' && appearance.wallpaper.animated && !reducedMotion} />
      {screen === 'lock' && <LockScreen onContinue={() => changeScreen('login')} />}
      {(screen === 'login' || screen === 'signing-in') && (
        <LoginScreen onLogin={signIn} loginRef={loginRef} isSigningIn={screen === 'signing-in'} avatarSrc={avatarSrc} />
      )}
      {screen === 'desktop' && (
        <Desktop
          onReturnToLogin={() => changeScreen('login')}
          headingRef={headingRef}
          musicAudioRef={musicAudioRef}
          avatarSrc={avatarSrc}
          reducedMotion={reducedMotion}
          onUpdate={updateAppearance}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><Preferences><App /></Preferences></StrictMode>);
