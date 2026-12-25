import { fitViewport, worldPoint } from './viewport';

const movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);

export function movement(keys: ReadonlySet<string>) {
  const x = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
  const y = Number(keys.has('KeyS')) - Number(keys.has('KeyW'));
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

export interface InputFrame {
  x: number;
  y: number;
  aimX: number;
  aimY: number;
  fire: boolean;
}

export function bindInput(arena: HTMLElement, eligible: () => boolean) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const keys = new Set<string>();
  let pointer: number | undefined;
  let cursor: { x: number; y: number } | undefined;
  const frame: InputFrame = { x: 0, y: 0, aimX: 0, aimY: -1, fire: false };

  function release() {
    const captured = pointer;
    pointer = undefined;
    frame.fire = false;
    if (captured !== undefined && arena.hasPointerCapture(captured)) arena.releasePointerCapture(captured);
  }

  function clear() {
    keys.clear();
    cursor = undefined;
    release();
  }

  function move(event: PointerEvent) {
    if (eligible() && event.pointerType === 'mouse' && (pointer === undefined || pointer === event.pointerId)) {
      cursor = { x: event.clientX, y: event.clientY };
    }
  }

  function point() {
    if (!cursor) return;
    const rect = arena.getBoundingClientRect();
    const view = fitViewport(rect.width, rect.height, window.devicePixelRatio);
    if (view) return worldPoint(view, rect, cursor.x, cursor.y);
  }

  arena.addEventListener('keydown', event => {
    if (event.target !== arena || !eligible() || !movementKeys.has(event.code) ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!event.repeat) keys.add(event.code);
  }, options);
  arena.addEventListener('keyup', event => { keys.delete(event.code); }, options);
  arena.addEventListener('pointermove', move, options);
  arena.addEventListener('pointerdown', event => {
    if (!eligible() || event.target !== arena || event.pointerType !== 'mouse' ||
        event.button !== 0 || pointer !== undefined) return;
    move(event);
    if (!point()?.inside) return;
    try {
      arena.setPointerCapture(event.pointerId);
      pointer = event.pointerId;
      frame.fire = true;
    } catch {
      clear();
    }
  }, options);
  window.addEventListener('pointerup', event => {
    if (event.pointerId === pointer && event.button === 0) release();
  }, options);
  window.addEventListener('mouseup', event => {
    if (pointer !== undefined && event.button === 0) release();
  }, options);
  arena.addEventListener('pointercancel', event => { if (event.pointerId === pointer) clear(); }, options);
  arena.addEventListener('lostpointercapture', event => { if (event.pointerId === pointer) clear(); }, options);

  return {
    clear,
    read(originX: number, originY: number) {
      const direction = movement(keys);
      frame.x = direction.x;
      frame.y = direction.y;
      const target = point();
      if (target) {
        const x = target.x - originX;
        const y = target.y - originY;
        const length = Math.hypot(x, y);
        if (length) {
          frame.aimX = x / length;
          frame.aimY = y / length;
        }
      }
      return frame;
    },
    dispose() {
      listeners.abort();
      clear();
    },
  };
}
