import { createContext, useContext, useLayoutEffect, useReducer, useRef } from 'react';
import { appRegistry } from './apps/registry';
import { useSoundEffects } from './sound-effects';
import { focusedWindow, frameLimits, initialWindowState, windowReducer } from './window-state';

const WindowContext = createContext(null);

export function WindowManager({ reducedMotion, children }) {
  const [state, dispatch] = useReducer(windowReducer, initialWindowState);
  const areaRef = useRef(null);
  const playSound = useSoundEffects();
  const focusedId = focusedWindow(state.windows)?.id;

  useLayoutEffect(() => {
    const area = areaRef.current;
    const observer = new ResizeObserver(() => dispatch({ type: 'layout', limits: frameLimits(area) }));
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!state.focus) return;
    const { target, id } = state.focus;
    const targetId = target === 'window' ? `${id}-window` : `${id}-task-button`;
    const element = document.getElementById(targetId) ?? document.getElementById('start-button');
    element?.focus({ preventScroll: true });
  }, [state.focus]);

  function openApp(id, request) {
    const app = appRegistry.find((app) => app.id === id && app.kind === 'window');
    if (!app) return;
    if (!state.windows.some((window) => window.id === id && window.status === 'open')) playSound('hover');
    dispatch({ type: 'open', id, request, size: app.size, limits: frameLimits(areaRef.current) });
  }

  function exitWindow(type, id) {
    if (state.windows.some((window) => window.id === id && window.status === 'open')) playSound('rebound');
    dispatch({ type, id, animated: !reducedMotion });
  }

  return (
    <WindowContext.Provider value={{ areaRef, windows: state.windows, focusedId, openApp, exitWindow, dispatch, reducedMotion }}>
      {children}
    </WindowContext.Provider>
  );
}

export function useWindowManager() {
  return useContext(WindowContext);
}
