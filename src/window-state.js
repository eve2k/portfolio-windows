export const windowMotionMs = 190;
export const initialWindowState = { windows: [], sequence: 0, focus: null };

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
export const focusedWindow = (windows) => windows.findLast(({ status }) => status === 'open');

export function frameLimits(area) {
  return {
    width: area.clientWidth,
    height: area.clientHeight,
    minWidth: Math.min(310, area.clientWidth),
    minHeight: Math.min(200, area.clientHeight),
  };
}

function fitFrame(frame, limits) {
  const width = clamp(frame.width, limits.minWidth, limits.width);
  const height = clamp(frame.height, limits.minHeight, limits.height);
  return {
    x: clamp(frame.x, 0, limits.width - width),
    y: clamp(frame.y, 0, limits.height - height),
    width,
    height,
  };
}

function initialFrame(limits, size, sequence) {
  const width = clamp(limits.width - 20, limits.minWidth, size?.width ?? 550);
  const height = clamp(limits.height - 20, limits.minHeight, size?.height ?? 355);
  const offset = (sequence % 6) * 24;
  return fitFrame({
    x: Math.round((limits.width - width) / 2) + offset,
    y: Math.round((limits.height - height) / 2) + offset,
    width,
    height,
  }, limits);
}

export function moveFrame(frame, edge, dx, dy, limits) {
  if (edge === 'move') return fitFrame({ ...frame, x: frame.x + dx, y: frame.y + dy }, limits);
  const right = frame.x + frame.width;
  const bottom = frame.y + frame.height;
  const x = edge.includes('w') ? clamp(frame.x + dx, 0, right - limits.minWidth) : frame.x;
  const y = edge.includes('n') ? clamp(frame.y + dy, 0, bottom - limits.minHeight) : frame.y;
  const nextRight = edge.includes('e') ? clamp(right + dx, x + limits.minWidth, limits.width) : right;
  const nextBottom = edge.includes('s') ? clamp(bottom + dy, y + limits.minHeight, limits.height) : bottom;
  return fitFrame({ x, y, width: nextRight - x, height: nextBottom - y }, limits);
}

export function windowReducer(state, action) {
  const { windows, sequence } = state;
  const { id, type } = action;
  if (type === 'layout') {
    return { ...state, windows: windows.map((window) => ({ ...window, frame: fitFrame(window.frame, action.limits) })) };
  }

  const entry = windows.find((window) => window.id === id);
  const others = windows.filter((window) => window.id !== id);
  const update = (changes) => windows.map((window) => window === entry ? { ...entry, ...changes } : window);

  if (type === 'open') {
    const window = entry
      ? { ...entry, status: 'open', request: action.request, openVersion: (entry.openVersion ?? 0) + Number(entry.status === 'closing') }
      : { id, request: action.request, status: 'open', maximized: false, frame: initialFrame(action.limits, action.size, sequence) };
    return { ...state, windows: [...others, window], sequence: sequence + Number(!entry), focus: { target: 'window', id } };
  }
  if (!entry) return state;

  if (type === 'finish' && entry.status === action.status) {
    if (entry.status === 'closing') return { ...state, windows: others };
    if (entry.status === 'minimizing') return { ...state, windows: update({ status: 'minimized' }) };
  }
  if (entry.status !== 'open') return state;

  if (type === 'activate' && focusedWindow(windows) !== entry) {
    return { ...state, windows: [...others, entry] };
  }
  if (type === 'frame') return { ...state, windows: update({ frame: action.frame }) };
  if (type === 'maximize') return { ...state, windows: update({ maximized: !entry.maximized }) };
  if (type === 'minimize') {
    return { ...state, windows: update({ status: action.animated ? 'minimizing' : 'minimized' }), focus: { target: 'taskbar', id } };
  }
  if (type === 'close') {
    const next = focusedWindow(others);
    return {
      ...state,
      windows: action.animated ? update({ status: 'closing' }) : others,
      focus: next ? { target: 'window', id: next.id } : { target: 'taskbar', id },
    };
  }
  return state;
}
