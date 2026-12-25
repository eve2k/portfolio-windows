import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createSession, type AudioLease, type Phase, type PrepareSession } from './session';
import './shell.css';

const labels = {
  en: {
    ready: 'Ready', failed: 'Startup failed', running: 'Session active', starting: 'Preparing session…', paused: 'Paused',
    failure: 'The session could not start. Try again or exit to the desktop.',
    controls: 'Use WASD to move. Aim with the mouse and hold the left button to fire.',
    touch: 'Combat requires a keyboard and mouse. You can exit to the desktop.',
    start: 'Start', resume: 'Resume', retry: 'Retry', pause: 'Pause', exit: 'Exit game',
    fullscreen: 'Fullscreen', windowed: 'Exit fullscreen',
    fullscreenDenied: 'Fullscreen is unavailable. You can use the window’s Maximize control.',
    flashing: 'Reduce flashing', arena: 'Game arena', escape: 'Press Escape to pause.',
  },
  vi: {
    ready: 'Sẵn sàng', failed: 'Khởi động thất bại', running: 'Phiên đang hoạt động', starting: 'Đang chuẩn bị phiên…', paused: 'Đã tạm dừng',
    failure: 'Không thể bắt đầu phiên. Hãy thử lại hoặc thoát về màn hình nền.',
    controls: 'Dùng WASD để di chuyển. Ngắm bằng chuột và giữ nút trái để bắn.',
    touch: 'Chiến đấu cần bàn phím và chuột. Bạn có thể thoát về màn hình nền.',
    start: 'Bắt đầu', resume: 'Tiếp tục', retry: 'Thử lại', pause: 'Tạm dừng', exit: 'Thoát game',
    fullscreen: 'Toàn màn hình', windowed: 'Thoát toàn màn hình',
    fullscreenDenied: 'Không thể mở toàn màn hình. Bạn có thể phóng to cửa sổ.',
    flashing: 'Giảm chớp sáng', arena: 'Khu vực chơi', escape: 'Nhấn Escape để tạm dừng.',
  },
};

interface Props {
  status: 'open' | 'minimizing' | 'minimized' | 'closing';
  foreground: boolean;
  maximized: boolean;
  language: keyof typeof labels;
  reducedMotion: boolean;
  close(): void;
  acquireAudio(silence: () => void): AudioLease | undefined;
  prepare?: PrepareSession;
}

const prepareRuntime: PrepareSession = async context => {
  const runtime = await import('./runtime/prepare');
  context.signal.throwIfAborted();
  return runtime.prepare(context);
};

export default function EndingEShell(props: Props) {
  const { status, foreground, maximized, language, reducedMotion, close } = props;
  const text = labels[language];
  const root = useRef<HTMLElement>(null);
  const arena = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const session = useRef<ReturnType<typeof createSession>>(null);
  const lease = useRef<AudioLease>(null);
  const fullscreenPending = useRef(false);
  const accessibleFocus = useRef(false);
  const [phase, setPhase] = useState<Phase>('ready');
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenDenied, setFullscreenDenied] = useState(false);
  const [reduceFlashing, setReduceFlashing] = useState(false);
  const motionPreference = useRef({ reducedMotion, reduceFlashing });
  useLayoutEffect(() => { motionPreference.current = { reducedMotion, reduceFlashing }; }, [reducedMotion, reduceFlashing]);
  const [hasPointer, setHasPointer] = useState(() => window.matchMedia('(any-pointer: fine)').matches);

  function releaseAudio() {
    const current = lease.current;
    lease.current = null;
    current?.release();
  }

  function pause() {
    try {
      session.current?.suspend();
    } finally {
      releaseAudio();
    }
  }

  useLayoutEffect(() => {
    const element = root.current!;
    const pointer = window.matchMedia('(any-pointer: fine)');
    const scope = new AbortController();
    const options = { signal: scope.signal };

    function pointerChanged() {
      setHasPointer(pointer.matches);
      if (!pointer.matches) pause();
    }

    let wasFullscreen = false;
    function fullscreenChanged() {
      const active = document.fullscreenElement === element;
      setFullscreen(active);
      if (wasFullscreen && !active) pause();
      wasFullscreen = active;
    }

    document.addEventListener('fullscreenchange', fullscreenChanged, options);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, options);
    window.addEventListener('blur', pause, options);
    pointer.addEventListener('change', pointerChanged, options);
    return () => {
      scope.abort();
      const current = session.current;
      session.current = null;
      try {
        current?.dispose();
      } finally {
        releaseAudio();
        if (document.fullscreenElement === element) void document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (status !== 'open' || !foreground) pause();
  }, [status, foreground]);

  useLayoutEffect(() => {
    if (phase !== 'paused' && phase !== 'failed') return;
    const { activeElement } = document;
    if (accessibleFocus.current && foreground && status === 'open' && !document.hidden &&
        (activeElement === arena.current || root.current?.contains(activeElement))) {
      primary.current?.focus();
    }
    accessibleFocus.current = false;
  }, [phase, foreground, status]);

  function start() {
    const target = arena.current;
    if (!target || !hasPointer || status !== 'open' || !foreground || document.hidden || !document.hasFocus()) return;
    target.focus({ preventScroll: true });
    if (document.activeElement !== target) return;
    if (!session.current || session.current.signal.aborted) {
      const current: ReturnType<typeof createSession> = createSession(signal => (props.prepare ?? prepareRuntime)({
        id: current.id, signal, arena: target, canRun: current.canRun,
        getEffects: () => motionPreference.current,
        acquireAudio(silence) {
          if (!current.canRun() || session.current !== current) return;
          if (lease.current) return lease.current;
          const acquired = props.acquireAudio(silence);
          if (!acquired) return;
          const handle = { release() {
            if (lease.current === handle) lease.current = null;
            acquired.release();
          } };
          lease.current = handle;
          return handle;
        },
        reportFailure: current.fail,
      }), next => {
        if (next === 'failed') {
          releaseAudio();
          accessibleFocus.current = true;
        }
        setPhase(next);
      });
      session.current = current;
    }
    void session.current.start();
  }

  function handleEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.target !== arena.current || (phase !== 'running' && phase !== 'starting')) return;
    if (!fullscreen) event.preventDefault();
    event.stopPropagation();
    accessibleFocus.current = true;
    pause();
  }

  async function toggleFullscreen() {
    const element = root.current;
    if (!element || fullscreenPending.current) return;
    fullscreenPending.current = true;
    setFullscreenDenied(false);
    try {
      if (document.fullscreenElement === element) {
        await document.exitFullscreen();
      } else {
        await element.requestFullscreen();
        if ((!element.isConnected || element.closest('[data-state]')?.getAttribute('data-state') !== 'open') &&
            document.fullscreenElement === element) await document.exitFullscreen();
      }
    } catch {
      if (element.isConnected) setFullscreenDenied(true);
    } finally {
      fullscreenPending.current = false;
    }
  }

  const active = phase === 'starting' || phase === 'running';
  return (
    <section ref={root} className="ending-e" aria-label="Ending E" data-phase={phase}
      data-maximized={maximized} data-reduced-motion={reducedMotion}>
      <header className="ending-e-tools">
        <span role="status">{text[phase]}</span>
        <div>
          <button type="button" onClick={() => void toggleFullscreen()}>{fullscreen ? text.windowed : text.fullscreen}</button>
          <button type="button" onClick={close}>{text.exit}</button>
        </div>
      </header>
      {fullscreenDenied && <p className="ending-e-feedback" role="status">{text.fullscreenDenied}</p>}
      <div className="ending-e-arena" ref={arena} tabIndex={-1} aria-label={text.arena}
        onKeyDown={handleEscape} onBlur={pause}
        onPointerCancel={() => session.current?.clearInput()}
        onLostPointerCapture={event => { if (event.buttons & 1) session.current?.clearInput(); }}>
        <div className="ending-e-reticle" aria-hidden="true"><span /></div>
      </div>
      <div className="ending-e-panel">
        {phase === 'ready' && <h2>Ending E</h2>}
        {phase === 'failed' && <p role="alert">{text.failure}</p>}
        {phase === 'ready' && <p>{hasPointer ? text.controls : text.touch}</p>}
        {active && <p>{text.escape}</p>}
        {active
          ? <button type="button" onPointerDown={event => event.preventDefault()} onClick={() => {
              accessibleFocus.current = true;
              pause();
            }}>{text.pause}</button>
          : hasPointer && <button type="button" ref={primary} onClick={start}>
              {phase === 'failed' ? text.retry : phase === 'paused' ? text.resume : text.start}
            </button>}
      </div>
      <label className="ending-e-settings">
        <input type="checkbox" checked={reduceFlashing} onChange={event => setReduceFlashing(event.target.checked)} />
        {text.flashing}
      </label>
    </section>
  );
}
