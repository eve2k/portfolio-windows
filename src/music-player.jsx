import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { tracks } from './data/tracks';

const storageKey = 'eve2k-music';
function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return {
      volume: Number.isFinite(saved?.volume) ? Math.max(0, Math.min(1, saved.volume)) : 0.35,
      muted: saved?.muted === true,
      repeat: ['off', 'all', 'one'].includes(saved?.repeat) ? saved.repeat : 'off',
      collapsed: saved?.collapsed === true,
      x: Number.isFinite(saved?.x) ? saved.x : null,
      y: Number.isFinite(saved?.y) ? saved.y : 16,
    };
  } catch { return { volume: 0.35, muted: false, repeat: 'off', collapsed: false, x: null, y: 16 }; }
}
function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
function PlayerIcon({ name }) {
  const paths = {
    repeat: 'm17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-1v3a2 2 0 0 1-2 2H3',
    shuffle: 'm18 14 4 4-4 4M18 2l4 4-4 4M2 18h3c5 0 9-12 14-12h3M2 6h3c2 0 4 2 5 4m4 4c2 3 3 4 5 4h3',
    muted: 'm11 5-6 4H2v6h3l6 4V5m6 4 5 6m0-6-5 6',
    low: 'm11 5-6 4H2v6h3l6 4V5m4 4a5 5 0 0 1 0 6',
    high: 'm11 5-6 4H2v6h3l6 4V5m4 4a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12',
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
export function MusicPlayer({ audioRef }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [notice, setNotice] = useState('');
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const widgetRef = useRef(null);
  const drag = useRef(null);
  const playRef = useRef(null);
  const track = tracks[trackIndex];
  const update = changes => setPreferences(current => ({ ...current, ...changes }));

  function play() {
    const audio = audioRef.current;
    setNotice('');
    if (audio.error) audio.load();
    audio.play().catch(error => {
      if (error.name === 'AbortError') return;
      setPlaying(!audio.paused);
      setNotice(error.name === 'NotAllowedError' ? 'Click to play' : 'This track could not be played. Try again.');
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
  const ended = useEffectEvent(() => {
    if (preferences.repeat === 'one') { audioRef.current.currentTime = 0; play(); }
    else if (shuffle || trackIndex < tracks.length - 1 || preferences.repeat === 'all') changeTrack(1, true);
  });
  useEffect(() => {
    const audio = audioRef.current;
    audio.preload = 'metadata';
    audio.loop = false;
    audio.src = tracks[0].src;
    const events = {
      play: () => setPlaying(true), pause: () => setPlaying(false),
      timeupdate: () => { if (!document.hidden) setPosition(audio.currentTime); },
      durationchange: () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0),
      loadedmetadata: () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0),
      ended: () => ended(),
      error: () => { setPlaying(false); setNotice('This track could not be played. Try again.'); },
    };
    const visibility = () => { setHidden(document.hidden); setPosition(audio.currentTime); };
    document.addEventListener('visibilitychange', visibility);
    for (const [name, listener] of Object.entries(events)) audio.addEventListener(name, listener);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      for (const [name, listener] of Object.entries(events)) audio.removeEventListener(name, listener);
      audio.pause();
    };
  }, [audioRef]);
  useEffect(() => {
    audioRef.current.volume = preferences.volume;
    audioRef.current.muted = preferences.muted;
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { /* Session state still works when storage is unavailable. */ }
  }, [audioRef, preferences]);

  useLayoutEffect(() => {
    const widget = widgetRef.current;
    function constrain() {
      const parent = widget.parentElement;
      const maxX = Math.max(0, parent.clientWidth - widget.offsetWidth);
      const maxY = Math.max(0, parent.clientHeight - widget.offsetHeight);
      setPreferences(current => {
        const x = Math.min(maxX, Math.max(0, current.x ?? maxX - 16));
        const y = Math.min(maxY, Math.max(0, current.y));
        return current.x === x && current.y === y ? current : { ...current, x, y };
      });
    }
    const observer = new ResizeObserver(constrain);
    observer.observe(widget); observer.observe(widget.parentElement); constrain();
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
  return <section ref={widgetRef} className={'music-widget' + (preferences.collapsed ? ' is-collapsed' : '')} data-dragging={dragging} data-hidden-tab={hidden} aria-label="Music player"
    style={{ left: preferences.x ?? undefined, top: preferences.y, right: preferences.x === null ? 16 : 'auto' }}>
    <div className="music-drag-handle" title="Drag to move; arrow keys to reposition" aria-label="Move music player" role="button" tabIndex={0}
      onKeyDown={event => { const moves = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }; if (moves[event.key]) { event.preventDefault(); const [dx, dy] = moves[event.key]; const widget = widgetRef.current; update({ x: Math.max(0, Math.min(widget.parentElement.clientWidth - widget.offsetWidth, preferences.x + dx)), y: Math.max(0, Math.min(widget.parentElement.clientHeight - widget.offsetHeight, preferences.y + dy)) }); } }}
      onPointerDown={event => { if (event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: preferences.x, top: preferences.y }; }}
      onPointerMove={event => { const start = drag.current; if (start?.id !== event.pointerId) return; const widget = widgetRef.current; update({ x: Math.max(0, Math.min(widget.parentElement.clientWidth - widget.offsetWidth, start.left + event.clientX - start.x)), y: Math.max(0, Math.min(widget.parentElement.clientHeight - widget.offsetHeight, start.top + event.clientY - start.y)) }); }}
      onPointerUp={() => { drag.current = null; setDragging(false); }} onLostPointerCapture={() => { drag.current = null; setDragging(false); }}>⠿</div>
    <button className="music-collapse" aria-label={preferences.collapsed ? 'Expand music player' : 'Collapse music player'} title={preferences.collapsed ? 'Expand' : 'Collapse'} onClick={collapse}>{preferences.collapsed ? '+' : '−'}</button>
    {preferences.collapsed ? <button ref={playRef} className="music-compact-play" aria-label={playing ? 'Pause' : 'Click to play'} onClick={toggle}><img src={track.cover} alt="" /><span className="music-compact-symbol" aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span><svg className="music-progress-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" pathLength="100" /><circle cx="50" cy="50" r="47" pathLength="100" strokeDasharray={((duration ? position / duration : 0) * 100) + ' 100'} /></svg></button> :
      <><div className="music-widget-track"><img src={track.cover} alt="" width="52" height="52" /><div><h2 aria-live="polite">{track.title}</h2>{track.artist && <p>{track.artist}</p>}<p>Track {trackIndex + 1} of {tracks.length}</p></div></div>
      <div className="music-transport">
        <button className="music-previous" aria-label="Previous track" title="Previous track" onClick={() => changeTrack(-1)}><span className="music-skip-icon" aria-hidden="true" /></button>
        <button ref={playRef} className="music-play" aria-label={playing ? 'Pause' : 'Click to play'} title={playing ? 'Pause' : 'Click to play'} onClick={toggle}><span className={playing ? 'music-pause-icon' : 'music-play-icon'} aria-hidden="true" /></button>
        <button aria-label="Next track" title="Next track" onClick={() => changeTrack(1)}><span className="music-skip-icon" aria-hidden="true" /></button>
        <button className="music-repeat" data-repeat={preferences.repeat} aria-label={repeatLabel} title={repeatLabel} aria-pressed={preferences.repeat !== 'off'} onClick={() => update({ repeat: { off: 'all', all: 'one', one: 'off' }[preferences.repeat] })}><PlayerIcon name="repeat" />{preferences.repeat === 'one' && <span className="music-one-badge" aria-hidden="true">1</span>}</button>
        <button className="music-shuffle" aria-label="Shuffle" title="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)}><PlayerIcon name="shuffle" /></button>
      </div>
      <div className="music-sliders"><div className="music-progress"><span>{formatTime(position)}</span><input type="range" aria-label="Playback position" aria-valuetext={formatTime(position) + ' of ' + formatTime(duration)} min="0" max={duration || 1} step="1" value={Math.min(position, duration)} disabled={!duration} onChange={event => { const time = event.currentTarget.valueAsNumber; audioRef.current.currentTime = time; setPosition(time); }} /><span>{formatTime(duration)}</span></div>
      <div className="music-volume"><button aria-label={muteLabel} title={muteLabel} aria-pressed={speakerState === 'muted'} onClick={toggleMute}><PlayerIcon name={speakerState} /></button><input type="range" aria-label="Volume" aria-valuetext={Math.round(preferences.volume * 100) + '%' + (preferences.muted ? ' (muted)' : '')} min="0" max="100" step="1" value={Math.round(preferences.volume * 100)} onChange={event => update({ volume: event.currentTarget.valueAsNumber / 100 })} /></div></div></>}
    <p className={preferences.collapsed ? 'sr-only' : 'music-notice'} role="status">{notice || (!playing ? 'Click to play' : '')}</p>
  </section>;
}
