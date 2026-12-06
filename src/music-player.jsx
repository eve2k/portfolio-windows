import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { tracks } from './data/tracks';
import { GlassSurface } from './components/ui/glass-surface';
import { useSoundEffects } from './sound-effects';
import './music-player.css';

const storageKey = 'eve2k-music';
function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return {
      volume: Number.isFinite(saved?.volume) ? Math.max(0, Math.min(1, saved.volume)) : 0.35,
      muted: saved?.muted === true,
      repeat: ['off', 'all', 'one'].includes(saved?.repeat) ? saved.repeat : 'off',
      collapsed: saved?.collapsed === true,
    };
  } catch { return { volume: 0.35, muted: false, repeat: 'off', collapsed: false }; }
}

export function startMusic(audio) {
  const { volume, muted } = readPreferences();
  audio.volume = volume;
  audio.muted = muted;
  audio.src = tracks[0].src;
  audio.play().catch(() => {
    // If automatic playback is blocked, the widget still offers its Play button.
  });
}

function fitWidgetPosition(widget, x, y) {
  const parent = widget.parentElement;
  return {
    x: Math.max(0, Math.min(x, parent.clientWidth - widget.offsetWidth)),
    y: Math.max(0, Math.min(y, parent.clientHeight - widget.offsetHeight)),
  };
}
function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
function PlayerIcon({ name }) {
  const paths = {
    play: 'm8 5 11 7-11 7z',
    pause: 'M9 5v14m6-14v14',
    next: 'm5 5 11 7-11 7zM19 5v14',
    previous: 'm19 5-11 7 11 7zM5 5v14',
    repeat: 'm17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-1v3a2 2 0 0 1-2 2H3',
    shuffle: 'm18 14 4 4-4 4M18 2l4 4-4 4M2 18h3c5 0 9-12 14-12h3M2 6h3c2 0 4 2 5 4m4 4c2 3 3 4 5 4h3',
    muted: 'm11 5-6 4H2v6h3l6 4V5m6 4 5 6m0-6-5 6',
    low: 'm11 5-6 4H2v6h3l6 4V5m4 4a5 5 0 0 1 0 6',
    high: 'm11 5-6 4H2v6h3l6 4V5m4 4a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12',
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
export function MusicPlayer({ audioRef }) {
  const [preferences, setPreferences] = useState(() => ({ ...readPreferences(), ...(matchMedia('(max-width: 767px)').matches ? { collapsed: true } : {}) }));
  const playSound = useSoundEffects();
  const [widgetPosition, setWidgetPosition] = useState(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [notice, setNotice] = useState('');
  const [coverAccent, setCoverAccent] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const widgetRef = useRef(null);
  const drag = useRef(null);
  const playRef = useRef(null);
  const track = tracks[trackIndex];
  const update = changes => setPreferences(current => ({ ...current, ...changes }));

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 24;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0, 24, 24);
        const { data } = context.getImageData(0, 0, 24, 24);
        let weight = 0;
        const channels = [0, 0, 0];
        for (let index = 0; index < data.length; index += 4) {
          const pixel = data.subarray(index, index + 3);
          const high = Math.max(...pixel);
          const low = Math.min(...pixel);
          if (data[index + 3] < 200 || high < 65 || high - low < 40) continue;
          const saturation = high - low;
          weight += saturation;
          pixel.forEach((channel, channelIndex) => { channels[channelIndex] += channel * saturation; });
        }
        if (weight) setCoverAccent({ cover: track.cover, color: 'rgb(' + channels.map(channel => Math.round(channel / weight)).join(' ') + ')' });
      } catch { /* An unreadable cover uses the theme accent. */ }
    };
    image.src = track.cover;
    return () => { image.onload = null; };
  }, [track.cover]);

  function play() {
    const audio = audioRef.current;
    setNotice('');
    if (audio.error) audio.load();
    audio.play().catch(error => {
      if (error.name === 'AbortError') return;
      setPlaying(!audio.paused);
      setNotice(error.name === 'NotAllowedError' ? 'Playback was blocked. Press Play to retry.' : 'This track could not be played. Try again.');
    });
  }
  function toggle() { if (audioRef.current.paused) play(); else audioRef.current.pause(); }
  function changeTrack(offset, autoplay = !audioRef.current.paused) {
    const next = shuffle && tracks.length > 1
      ? (trackIndex + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length
      : (trackIndex + offset + tracks.length) % tracks.length;
    setTrackIndex(next); setPosition(0); setDuration(0); setNotice('');
    audioRef.current.src = tracks[next].src;
    if (autoplay) play();
  }
  function skipTrack(offset) {
    if (!preferences.muted && preferences.volume > 0) playSound('skip');
    changeTrack(offset);
  }
  const ended = useEffectEvent(() => {
    if (preferences.repeat === 'one') { audioRef.current.currentTime = 0; play(); }
    else if (shuffle || trackIndex < tracks.length - 1 || preferences.repeat === 'all') changeTrack(1, true);
  });
  useEffect(() => {
    const audio = audioRef.current;
    const syncPlayback = () => setPlaying(!audio.paused && !audio.ended);
    const syncDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const events = {
      play: syncPlayback, pause: syncPlayback,
      timeupdate: () => { if (!document.hidden) setPosition(audio.currentTime); },
      durationchange: syncDuration,
      loadedmetadata: syncDuration,
      ended: () => ended(),
      error: () => { setPlaying(false); setNotice('This track could not be played. Try again.'); },
    };
    const visibility = () => { setHidden(document.hidden); setPosition(audio.currentTime); };
    document.addEventListener('visibilitychange', visibility);
    for (const [name, listener] of Object.entries(events)) audio.addEventListener(name, listener);
    syncPlayback();
    syncDuration();
    setPosition(audio.currentTime);
    if (audio.error) events.error();
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      for (const [name, listener] of Object.entries(events)) audio.removeEventListener(name, listener);
    };
  }, [audioRef]);
  useEffect(() => {
    audioRef.current.volume = preferences.volume;
    audioRef.current.muted = preferences.muted;
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { /* Session state still works when storage is unavailable. */ }
  }, [audioRef, preferences]);

  useLayoutEffect(() => {
    const widget = widgetRef.current;
    const observer = new ResizeObserver(() => {
      setWidgetPosition(current => {
        if (!current) return current;
        const next = fitWidgetPosition(widget, current.x, current.y);
        return current.x === next.x && current.y === next.y ? current : next;
      });
    });
    observer.observe(widget);
    observer.observe(widget.parentElement);
    return () => observer.disconnect();
  }, []);

  const mediaPlay = useEffectEvent(play);
  const mediaNext = useEffectEvent(() => changeTrack(1));
  const mediaPrevious = useEffectEvent(() => changeTrack(-1));
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    if ('MediaMetadata' in window) navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title, artist: track.artist, artwork: [{ src: track.cover }],
    });
    const actions = {
      play: () => mediaPlay(), pause: () => audioRef.current.pause(),
      nexttrack: () => mediaNext(), previoustrack: () => mediaPrevious(),
      seekto: details => { if (Number.isFinite(details.seekTime)) audioRef.current.currentTime = Math.min(audioRef.current.duration || 0, Math.max(0, details.seekTime)); },
      seekbackward: details => { audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - (details.seekOffset || 10)); },
      seekforward: details => { audioRef.current.currentTime = Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + (details.seekOffset || 10)); },
    };
    for (const [name, handler] of Object.entries(actions)) { try { navigator.mediaSession.setActionHandler(name, handler); } catch {} }
    return () => { for (const name of Object.keys(actions)) { try { navigator.mediaSession.setActionHandler(name, null); } catch {} } navigator.mediaSession.metadata = null; };
  }, [audioRef, track]);
  useEffect(() => { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; }, [playing]);

  function collapse() { update({ collapsed: !preferences.collapsed }); requestAnimationFrame(() => playRef.current?.focus()); }
  const repeatLabel = 'Repeat ' + preferences.repeat;
  const speakerState = preferences.muted || preferences.volume === 0 ? 'muted' : preferences.volume < 0.5 ? 'low' : 'high';
  const muteLabel = speakerState === 'muted' ? 'Unmute' : 'Mute (' + speakerState + ' volume)';
  function toggleMute() {
    update({ muted: speakerState !== 'muted', volume: speakerState === 'muted' && preferences.volume === 0 ? 0.35 : preferences.volume });
  }
  const progress = duration ? Math.min(1, Math.max(0, position / duration)) : 0;
  const volume = Math.round(preferences.volume * 100);
  const playLabel = playing ? 'Pause' : 'Play';
  return <section ref={widgetRef} className={'music-widget' + (preferences.collapsed ? ' is-collapsed' : '')} data-positioned={Boolean(widgetPosition)} data-playing={playing} data-dragging={dragging} data-hidden-tab={hidden} aria-label="Music player"
    style={{ left: widgetPosition?.x, top: widgetPosition?.y, right: widgetPosition ? 'auto' : undefined, '--cover-accent': coverAccent?.cover === track.cover ? coverAccent.color : undefined }}>
    <GlassSurface radius={preferences.collapsed ? 999 : 26} />
    <div className="music-drag-handle" title="Drag to move; arrow keys to reposition" aria-label="Move music player" role="button" tabIndex={0}
      onKeyDown={event => {
        const moves = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
        if (!moves[event.key]) return;
        event.preventDefault();
        const [dx, dy] = moves[event.key];
        const widget = widgetRef.current;
        setWidgetPosition(fitWidgetPosition(widget, widget.offsetLeft + dx, widget.offsetTop + dy));
      }}
      onPointerDown={event => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
        const widget = widgetRef.current;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: widget.offsetLeft, top: widget.offsetTop };
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (start?.id !== event.pointerId) return;
        setWidgetPosition(fitWidgetPosition(widgetRef.current, start.left + event.clientX - start.x, start.top + event.clientY - start.y));
      }}
      onPointerUp={() => { drag.current = null; setDragging(false); }} onLostPointerCapture={() => { drag.current = null; setDragging(false); }}>⠿</div>
    <button className="music-collapse" aria-label={preferences.collapsed ? 'Expand music player' : 'Collapse music player'} title={preferences.collapsed ? 'Expand' : 'Collapse'} onClick={collapse}>{preferences.collapsed ? '+' : '−'}</button>
    {preferences.collapsed ? (
      <button ref={playRef} className="music-compact-play" aria-label={playLabel} onClick={toggle}>
        <img className="music-disc" src={track.cover} alt="" />
        <span className="music-compact-symbol"><PlayerIcon name={playing ? 'pause' : 'play'} /></span>
        <svg className="music-progress-ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="47" />
          <circle cx="50" cy="50" r="47" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - progress * 100} />
        </svg>
      </button>
    ) : (
      <div className="music-expanded">
        <img className="music-cover" src={track.cover} alt="" />
        <div className="music-widget-track">
          <div>
            <h2 aria-live="polite">{track.title}</h2>
            {track.artist && <p className="music-artist">{track.artist}</p>}
          </div>
          <span className="music-track-count" aria-label={'Track ' + (trackIndex + 1) + ' of ' + tracks.length}>{trackIndex + 1}/{tracks.length}</span>
        </div>
        <div className="music-progress">
          <input type="range" aria-label="Playback position" aria-valuetext={formatTime(position) + ' of ' + formatTime(duration)}
            min="0" max={duration || 1} step="1" value={Math.min(position, duration)} disabled={!duration}
            style={{ '--range-fill': progress * 100 + '%' }}
            onChange={event => { const time = event.currentTarget.valueAsNumber; audioRef.current.currentTime = time; setPosition(time); }} />
          <div className="music-times"><span>{formatTime(position)}</span><span>{formatTime(duration)}</span></div>
        </div>
        <div className="music-transport">
          <button className="music-shuffle" aria-label="Shuffle" title="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)}><PlayerIcon name="shuffle" /></button>
          <button aria-label="Previous track" title="Previous track" onClick={() => skipTrack(-1)}><PlayerIcon name="previous" /></button>
          <button ref={playRef} className="music-play" aria-label={playLabel} title={playLabel} onClick={toggle}><PlayerIcon name={playing ? 'pause' : 'play'} /></button>
          <button aria-label="Next track" title="Next track" onClick={() => skipTrack(1)}><PlayerIcon name="next" /></button>
          <button className="music-repeat" aria-label={repeatLabel} title={repeatLabel} aria-pressed={preferences.repeat !== 'off'}
            onClick={() => update({ repeat: { off: 'all', all: 'one', one: 'off' }[preferences.repeat] })}>
            <PlayerIcon name="repeat" />{preferences.repeat === 'one' && <span className="music-one-badge" aria-hidden="true">1</span>}
          </button>
        </div>
        <div className="music-volume">
          <button aria-label={muteLabel} title={muteLabel} aria-pressed={speakerState === 'muted'} onClick={toggleMute}><PlayerIcon name={speakerState} /></button>
          <input type="range" aria-label="Volume" aria-valuetext={volume + '%' + (preferences.muted ? ' (muted)' : '')}
            min="0" max="100" step="1" value={volume} style={{ '--range-fill': volume + '%' }}
            onChange={event => {
              const nextVolume = event.currentTarget.valueAsNumber / 100;
              if (!preferences.muted && nextVolume > 0) playSound('level');
              update({ volume: nextVolume });
            }} />
        </div>
      </div>
    )}
    <p className={preferences.collapsed || !notice ? 'sr-only' : 'music-notice'} role="status">{notice}</p>
  </section>;
}
