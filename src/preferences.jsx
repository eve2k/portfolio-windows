import { createContext, useContext, useEffect, useState } from 'react';
import { defaults, themes, visualThemes } from './data/settings';
import { browserLanguage } from './data/i18n';
import { wallpapers } from './data/wallpapers';
const Context = createContext(null);
const key = 'eve2k-desktop-settings';
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return { accent: Object.values(themes).includes(saved?.accent) ? saved.accent : defaults.accent,
      animations: typeof saved?.animations === 'boolean' ? saved.animations : defaults.animations,
      autoHideTaskbar: saved?.autoHideTaskbar === true,
      soundEffects: saved?.soundEffects !== false,
      theme: visualThemes.includes(saved?.theme) ? saved.theme : 'crimson',
      language: ['vi', 'en'].includes(saved?.language) ? saved.language : browserLanguage, hour12: saved?.hour12 === true,
      wallpaper: wallpapers.some(item => item.id === saved?.wallpaper) ? saved.wallpaper : defaults.wallpaper };
  } catch { return defaults; }
}
export function Preferences({ children }) {
  const [values, setValues] = useState(read);
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', values.accent);
    document.documentElement.dataset.theme = values.theme;
    document.documentElement.dataset.animations = String(values.animations);
    document.documentElement.lang = values.language;
    try { localStorage.setItem(key, JSON.stringify(values)); } catch { /* Preferences remain available for this session. */ }
  }, [values]);
  return <Context.Provider value={{ values, update: (name, value) => setValues(current => ({ ...current, [name]: value })) }}>{children}</Context.Provider>;
}
export const usePreferences = () => useContext(Context);
