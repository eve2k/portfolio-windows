import { useEffect, useRef, useState } from 'react';

const track = 'Camellya Story OST 1';
const bars = [8, 16, 12, 7, 10, 12, 16, 24, 24, 9, 15, 11, 6, 8, 10, 16, 25, 23, 8, 15, 11, 7, 8, 12, 15, 24, 24, 10, 16, 12, 8, 13, 24, 24];
const labels = {
  en: { music: 'Music', play: 'Play', pause: 'Pause', seek: 'Playback position', volume: 'Volume', error: 'Could not play this track. Try again.' },
  vi: { music: 'Nhạc', play: 'Phát', pause: 'Tạm dừng', seek: 'Vị trí phát', volume: 'Âm lượng', error: 'Không phát được bản nhạc. Hãy thử lại.' },
};

export function useMusicPlayer() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(.2);
  const [error, setError] = useState(false);

  useEffect(() => {
    const player = audio.current;
    player.volume = .2;
    return () => player.pause();
  }, []);

  async function toggle() {
    const player = audio.current;
    if (!player.paused) {
      player.pause();
      return;
    }
    setError(false);
    if (player.error) player.load();
    try {
      await player.play();
    } catch (failure) {
      if (failure.name !== 'AbortError') setError(true);
    }
  }

  return {
    playing, position, duration, volume, error, toggle,
    seek(value) {
      audio.current.currentTime = value;
      setPosition(value);
    },
    changeVolume(value) {
      audio.current.volume = value;
      setVolume(audio.current.volume);
    },
    element: <audio ref={audio} loop preload="none" src="/audio/music/camellya-story-ost.m4a"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onDurationChange={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
      onTimeUpdate={event => setPosition(event.currentTarget.currentTime)}
      onError={() => { setPlaying(false); setError(true); }} />,
  };
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function MusicControls({ music, language, desktop = false }) {
  const text = labels[language];
  const { playing, position, duration, volume, error } = music;
  return <>
    {desktop && <div className="music-wave" data-playing={playing} aria-hidden="true">
      {bars.map((height, index) => <i key={index} style={{ '--bar-height': `${height}px`, '--bar-delay': `${index % 7 * -90}ms` }} />)}
    </div>}
    <h2>{track}</h2>
    <p>Wuthering Waves</p>
    <input className="music-seek" type="range" min="0" max={duration || 1} step=".1" value={position} disabled={!duration}
      aria-label={text.seek} aria-valuetext={`${formatTime(position)} / ${formatTime(duration)}`}
      onChange={event => music.seek(event.currentTarget.valueAsNumber)} />
    <div className="music-controls">
      <span className="music-time" aria-hidden="true">{formatTime(position)} / {formatTime(duration)}</span>
      <button type="button" className="music-play" aria-label={playing ? text.pause : text.play} onClick={music.toggle}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M6 4h4v16H6zm8 0h4v16h-4z' : 'M8 4v16l12-8z'} />
        </svg>
      </button>
      <input className="music-volume" type="range" min="0" max="1" step=".05" value={volume}
        aria-label={text.volume} aria-valuetext={`${Math.round(volume * 100)}%`}
        onChange={event => music.changeVolume(event.currentTarget.valueAsNumber)} />
    </div>
    {error && <p className="music-error" role="alert">{text.error}</p>}
  </>;
}
