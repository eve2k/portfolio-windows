import { SimpleView } from './simple-view';
import { dictionary } from './data/i18n';
import { lazy, StrictMode, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { defaultAppearance, defaultAvatar, loadAppearance, saveAppearance } from './appearance';
import { Clock, Desktop } from './desktop-shell';
import { primeMusic } from './music-player';
import { disposeSpectrum } from './audio-spectrum';
import { useSoundEffects } from './sound-effects';
import { Avatar, Wallpaper, useObjectUrl, useReducedMotion, useWallpaper } from './personalization';
import './styles.css';
import { Preferences, usePreferences } from './preferences';
import { wallpapers } from './data/wallpapers';
import { defaults } from './data/settings';
import { useVisits } from './community';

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
  const { values } = usePreferences();
  const label = values.language === 'vi' ? 'Tiếp tục đến màn hình đăng nhập' : 'Continue to sign in';

  useEffect(() => {
    function continueOnKey(event) {
      if (event.defaultPrevented || event.repeat || event.isComposing ||
          event.ctrlKey || event.altKey || event.metaKey ||
          ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(event.key) || /^F\d+$/.test(event.key)) return;
      event.preventDefault();
      onContinue();
    }
    window.addEventListener('keydown', continueOnKey);
    return () => window.removeEventListener('keydown', continueOnKey);
  }, [onContinue]);

  return (
    <main id="main-content" tabIndex={-1} className="screen lock-screen" aria-label="Lock screen">
      <Clock lockScreen />
      <button className="lock-unlock" aria-label={label} onClick={onContinue} type="button" />
    </main>
  );
}

function LoginScreen({ onLogin, loginRef, isSigningIn, avatarSrc }) {
  return (
    <main id="main-content" tabIndex={-1} className="screen login-screen" aria-labelledby="login-title">
      <div className="login-content">
        <Avatar src={avatarSrc} />
        <h1 id="login-title">eve2k</h1>
        <button
          className="login-button"
          onClick={onLogin}
          onKeyDown={event => { if (event.repeat) event.preventDefault(); }}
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
  const visitCount = useVisits();
  const [preferences, setPreferences] = useState({});
  const posterRef = useRef(null);
  const loginRef = useRef(null);
  const desktopRef = useRef(null);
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
  const matrix = !appearance.wallpaper.asset && preset.id === 'matrix';
  const glassTheme = topography || matrix || values.theme === 'midnight' ? 'dark' : 'light';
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
    const target = screen === 'desktop' ? desktopRef.current : loginRef.current;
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
    primeMusic(musicAudioRef.current);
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
    <div className="workspace" data-wallpaper={matrix ? 'matrix' : topography ? 'topography' : undefined} data-glass-theme={glassTheme}
      style={values.accent !== defaults.accent ? { '--desktop-accent': values.accent } : undefined}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <audio ref={musicAudioRef} preload="metadata" />
      {screen === 'boot' && <BootScreen />}
      <Wallpaper poster={wallpaper.poster} posterRef={posterRef} video={screen === 'boot' ? undefined : wallpaper.video}
        animateChanges={screen === 'desktop' && !reducedMotion}
        matrix={matrix && screen !== 'boot'} matrixAnimated={appearance.wallpaper.animated && !reducedMotion}
        interactive={topography && screen !== 'boot' && appearance.wallpaper.animated && !reducedMotion} />
      {screen === 'lock' && <LockScreen onContinue={() => changeScreen('login')} />}
      {(screen === 'login' || screen === 'signing-in') && (
        <LoginScreen onLogin={signIn} loginRef={loginRef} isSigningIn={screen === 'signing-in'} avatarSrc={avatarSrc} />
      )}
      {screen === 'desktop' && (
        <Desktop
          onReturnToLogin={() => changeScreen('login')}
          desktopRef={desktopRef}
          musicAudioRef={musicAudioRef}
          avatarSrc={avatarSrc}
          reducedMotion={reducedMotion}
          visitCount={visitCount}
          onUpdate={updateAppearance}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><Preferences><App /></Preferences></StrictMode>);
