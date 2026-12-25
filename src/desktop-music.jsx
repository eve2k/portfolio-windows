import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createMusicOwnership } from './desktop-music-ownership';

const track = 'Camellya Story OST 1';
const barCount = 34;
const fadeMs = 450;
const labels = {
  en: { music: 'Music', play: 'Play', pause: 'Pause', seek: 'Playback position', volume: 'Volume', error: 'Could not play this track. Try again.' },
  vi: { music: 'Nhạc', play: 'Phát', pause: 'Tạm dừng', seek: 'Vị trí phát', volume: 'Âm lượng', error: 'Không phát được bản nhạc. Hãy thử lại.' },
};

export function useMusicPlayer() {
  const audio = useRef(null);
  const spectrum = useRef(null);
  const fadeTimer = useRef(null);
  const request = useRef(0);
  const ownership = useRef(null);
  const wantsPlayback = useRef(false);
  const volumePreference = useRef(.2);
  const [analyser, setAnalyser] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [playbackRequested, setPlaybackRequested] = useState(false);
  const [waveActive, setWaveActive] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(.2);
  const [error, setError] = useState(false);

  useLayoutEffect(() => {
    const player = audio.current;
    player.volume = volumePreference.current;
    const coordinator = createMusicOwnership(() => {
      request.current++;
      stopFade();
      setLevel(0);
      player.pause();
      setPlaying(false);
      setWaveActive(false);
    }, () => {
      if (wantsPlayback.current) void playDesktop();
    });
    ownership.current = coordinator;
    return () => {
      ownership.current = null;
      request.current++;
      stopFade();
      player.pause();
      const graph = spectrum.current;
      spectrum.current = null;
      if (graph) void graph.context.close().catch(() => {});
      coordinator.dispose();
    };
  }, []);

  function stopFade() {
    window.clearInterval(fadeTimer.current);
    fadeTimer.current = null;
  }

  function resetPlayback() {
    request.current++;
    wantsPlayback.current = false;
    setPlaybackRequested(false);
    stopFade();
    setPlaying(false);
    setWaveActive(false);
  }

  function setLevel(level) {
    const gain = spectrum.current?.gain;
    if (gain) gain.gain.value = level;
    else audio.current.volume = level;
  }

  function fadeTo(level, onComplete) {
    stopFade();
    const start = spectrum.current?.gain?.gain.value ?? audio.current.volume;
    const startTime = performance.now();
    fadeTimer.current = window.setInterval(() => {
      const progress = Math.min((performance.now() - startTime) / fadeMs, 1);
      setLevel(start + (level - start) * progress);
      if (progress < 1) return;
      stopFade();
      onComplete?.();
    }, 16);
  }

  function toggle() {
    const player = audio.current;
    const next = !wantsPlayback.current;
    wantsPlayback.current = next;
    setPlaybackRequested(next);
    if (ownership.current?.held()) return;
    if (next) void playDesktop();
    else {
      request.current++;
      setPlaying(false);
      fadeTo(0, () => player.pause());
    }
  }

  async function playDesktop() {
    const player = audio.current;
    if (!player || !ownership.current || ownership.current.held()) return;
    const currentRequest = ++request.current;
    setPlaying(true);
    stopFade();
    setError(false);
    if (player.error) player.load();
    if (player.paused) setLevel(0);
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext) {
      try {
        const graph = spectrum.current ??= { context: new AudioContext() };
        const { context } = graph;
        void context.resume().then(() => {
          if (spectrum.current !== graph || graph.gain) return;
          const gain = context.createGain();
          const node = context.createAnalyser();
          node.fftSize = 2048;
          node.smoothingTimeConstant = .78;
          node.minDecibels = -85;
          node.maxDecibels = -25;
          gain.gain.value = player.volume;
          gain.connect(node).connect(context.destination);
          context.createMediaElementSource(player).connect(gain);
          graph.gain = gain;
          player.volume = 1;
          setAnalyser(node);
        }).catch(() => { /* Keep native playback when analysis is unavailable. */ });
      } catch { /* Audio can still play without Web Audio support. */ }
    }
    try {
      await player.play();
      if (request.current === currentRequest) fadeTo(volumePreference.current);
      else if (!ownership.current || ownership.current.held()) player.pause();
    } catch (failure) {
      if (request.current !== currentRequest) return;
      resetPlayback();
      if (failure.name !== 'AbortError') setError(true);
    }
  }

  return {
    analyser, playing, playbackRequested, waveActive, position, duration, volume, error, toggle,
    acquireAudio: (silence) => ownership.current?.acquire(silence),
    seek(value) {
      audio.current.currentTime = value;
      setPosition(value);
    },
    changeVolume(value) {
      volumePreference.current = value;
      setVolume(value);
      if (!wantsPlayback.current || !waveActive) return;
      if (fadeTimer.current !== null) fadeTo(value);
      else setLevel(value);
    },
    element: <audio ref={audio} loop preload="none" src="/audio/music/camellya-story-ost.m4a"
      onPlaying={event => {
        if (ownership.current?.held()) event.currentTarget.pause();
        else setWaveActive(true);
      }} onPause={event => {
        if (event.currentTarget.paused) setWaveActive(false);
      }}
      onDurationChange={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
      onTimeUpdate={event => setPosition(event.currentTarget.currentTime)}
      onError={() => {
        if (ownership.current?.held()) return;
        resetPlayback();
        setError(true);
      }} />,
  };
}

function MusicWave({ analyser, playing, reducedMotion }) {
  const wave = useRef(null);

  useEffect(() => {
    if (!analyser || !playing || reducedMotion) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    const columns = Array.from(wave.current.children);
    const frequencies = new Uint8Array(analyser.frequencyBinCount);
    const binsPerHz = analyser.fftSize / analyser.context.sampleRate;
    const edge = index => Math.round(45 * (12_000 / 45) ** (index / columns.length) * binsPerHz);
    const bands = columns.map((_, index) => frequencies.subarray(edge(index), Math.max(edge(index) + 1, edge(index + 1))));
    let frame;

    function sample() {
      analyser.getByteFrequencyData(frequencies);
      columns.forEach((column, index) => {
        column.style.transform = `scaleY(${Math.max(0, ...bands[index]) / 255})`;
      });
      frame = requestAnimationFrame(sample);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (!document.hidden && desktop.matches) frame = requestAnimationFrame(sample);
    }

    sync();
    desktop.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      desktop.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      columns.forEach(column => column.style.removeProperty('transform'));
    };
  }, [analyser, playing, reducedMotion]);

  return <div className="music-wave" ref={wave} aria-hidden="true">
    {Array.from({ length: barCount }, (_, index) => <i key={index} />)}
  </div>;
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function MusicControls({ music, language, desktop = false, reducedMotion = false }) {
  const text = labels[language];
  const { playbackRequested, position, duration, volume, error } = music;
  return <>
    {desktop && <MusicWave analyser={music.analyser} playing={music.waveActive} reducedMotion={reducedMotion} />}
    <h2>{track}</h2>
    <p>Wuthering Waves</p>
    <input className="music-seek" type="range" min="0" max={duration || 1} step=".1" value={position} disabled={!duration}
      aria-label={text.seek} aria-valuetext={`${formatTime(position)} / ${formatTime(duration)}`}
      onChange={event => music.seek(event.currentTarget.valueAsNumber)} />
    <div className="music-controls">
      <span className="music-time" aria-hidden="true">{formatTime(position)} / {formatTime(duration)}</span>
      <button type="button" className="music-play" aria-label={playbackRequested ? text.pause : text.play} onClick={music.toggle}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={playbackRequested ? 'M6 4h4v16H6zm8 0h4v16h-4z' : 'M8 4v16l12-8z'} />
        </svg>
      </button>
      <input className="music-volume" type="range" min="0" max="1" step=".05" value={volume}
        aria-label={text.volume} aria-valuetext={`${Math.round(volume * 100)}%`}
        onChange={event => music.changeVolume(event.currentTarget.valueAsNumber)} />
    </div>
    {error && <p className="music-error" role="alert">{text.error}</p>}
  </>;
}
