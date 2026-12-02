import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const githubProfile = 'https://github.com/eve2k';
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const dateFormat = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long' });

function DesktopMark() {
  return (
    <span className="desktop-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function LoginScreen({ onLogin, loginRef }) {
  return (
    <main className="screen login-screen" aria-labelledby="login-title">
      <div className="login-card">
        <div className="avatar" aria-hidden="true">e<span>.</span></div>
        <div className="login-identity">
          <p>Personal portfolio</p>
          <h1 id="login-title">eve2k</h1>
        </div>
        <button className="login-button" onClick={onLogin} ref={loginRef} type="button">
          Login
        </button>
      </div>
    </main>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const updateClock = () => setNow(new Date());
    const timer = window.setInterval(updateClock, 1000);
    document.addEventListener('visibilitychange', updateClock);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updateClock);
    };
  }, []);

  return (
    <time className="clock" dateTime={now.toISOString()}>
      <span className="clock-time">{timeFormat.format(now)}</span>
      <span className="clock-date" lang="ja">{dateFormat.format(now)}</span>
    </time>
  );
}

function Start({ onReturnToLogin }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const actionRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    actionRef.current?.focus();
    function handleOutsidePointer(event) {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    }

    document.addEventListener('pointerdown', handleOutsidePointer);
    return () => document.removeEventListener('pointerdown', handleOutsidePointer);
  }, [isOpen]);

  function handleKeyDown(event) {
    if (!isOpen || event.key !== 'Escape') return;
    event.preventDefault();
    buttonRef.current?.focus();
    setIsOpen(false);
  }

  function handleBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  }

  return (
    <div className="start" ref={containerRef} onBlur={handleBlur} onKeyDown={handleKeyDown}>
      <button
        aria-controls="start-panel"
        aria-expanded={isOpen}
        className="start-button"
        onClick={() => setIsOpen(!isOpen)}
        ref={buttonRef}
        type="button"
      >
        <DesktopMark />
        <span>Start</span>
      </button>
      <div className="start-panel" id="start-panel" hidden={!isOpen}>
        <div className="start-profile">
          <div className="avatar avatar-small" aria-hidden="true">e<span>.</span></div>
          <span>eve2k</span>
        </div>
        <button className="start-action" onClick={onReturnToLogin} ref={actionRef} type="button">
          <span className="power-icon" aria-hidden="true" />
          Back to Login
        </button>
      </div>
    </div>
  );
}

function Desktop({ onReturnToLogin, headingRef }) {
  return (
    <main className="screen desktop-screen" aria-labelledby="desktop-title">
      <div className="desktop-content">
        <h1 className="sr-only" id="desktop-title" ref={headingRef} tabIndex={-1}>eve2k’s desktop</h1>
        <a className="shortcut" href={githubProfile} target="_blank" rel="noopener noreferrer">
          <span className="shortcut-icon" aria-hidden="true">&gt;_</span>
          <span className="shortcut-label">GitHub</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>

      <div className="taskbar" role="group" aria-label="Taskbar">
        <Start onReturnToLogin={onReturnToLogin} />
        <Clock />
      </div>
    </main>
  );
}

function App() {
  const [isDesktop, setIsDesktop] = useState(false);
  const loginRef = useRef(null);
  const headingRef = useRef(null);
  const shouldMoveFocus = useRef(false);

  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    const target = isDesktop ? headingRef.current : loginRef.current;
    target?.focus();
    shouldMoveFocus.current = false;
  }, [isDesktop]);

  function changeScreen(showDesktop) {
    shouldMoveFocus.current = true;
    setIsDesktop(showDesktop);
  }

  return (
    <div className="workspace">
      {isDesktop
        ? <Desktop onReturnToLogin={() => changeScreen(false)} headingRef={headingRef} />
        : <LoginScreen onLogin={() => changeScreen(true)} loginRef={loginRef} />}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
