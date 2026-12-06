import { usePreferences } from './preferences';

const clips = new Map();

export function useSoundEffects() {
  const { values } = usePreferences();

  return (name) => {
    if (!values.soundEffects) return;
    if (!clips.has(name)) {
      const audio = new Audio(`/audio/effects/${name}.wav`);
      audio.volume = 0.35;
      clips.set(name, audio);
    }
    const audio = clips.get(name);
    if (name === 'level' && !audio.paused) return;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  };
}
