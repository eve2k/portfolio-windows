import { createContext, useContext, useEffect, useState } from 'react';
import { defaults } from './data/settings';
import { browserLanguage } from './data/i18n';
const Context = createContext(null);
const key = 'eve2k-desktop-settings';
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return { animations: typeof saved?.animations === 'boolean' ? saved.animations : defaults.animations,
      autoHideTaskbar: saved?.autoHideTaskbar === true,
      soundEffects: saved?.soundEffects !== false,
      language: ['vi', 'en'].includes(saved?.language) ? saved.language : browserLanguage, hour12: saved?.hour12 === true };
  } catch { return defaults; }
}
export function Preferences({ children }) {
  const [values, setValues] = useState(read);
  useEffect(() => {
    document.documentElement.dataset.animations = String(values.animations);
    document.documentElement.lang = values.language;
    try { localStorage.setItem(key, JSON.stringify(values)); } catch { /* Preferences remain available for this session. */ }
  }, [values]);
  return <Context.Provider value={{ values, update: (name, value) => setValues(current => ({ ...current, [name]: value })) }}>{children}</Context.Provider>;
}
export const usePreferences = () => useContext(Context);
