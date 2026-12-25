import { afterEach, expect, it, vi } from 'vitest';
import { bindInput, movement } from '../src/apps/ending-e/runtime/input';

afterEach(() => vi.unstubAllGlobals());
function rig() {
  const host = Object.assign(new EventTarget(), { devicePixelRatio: 2 });
  vi.stubGlobal('window', host);
  let captured: number | undefined;
  const arena = Object.assign(new EventTarget(), {
    getBoundingClientRect: () => ({ left: 40, top: 20, width: 1280, height: 900 }),
    setPointerCapture(id: number) { captured = id; },
    hasPointerCapture(id: number) { return captured === id; },
    releasePointerCapture() { captured = undefined; },
  });
  let enabled = true;
  const input = bindInput(arena as unknown as HTMLElement, () => enabled);
  function send(target: EventTarget, type: string, props: object) {
    target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), props));
  }
  return {
    input, disable: () => { enabled = false; },
    pointer(type: string, x: number, y: number, target: EventTarget = arena) {
      send(target, type, { pointerType: 'mouse', pointerId: 1, button: 0, clientX: x, clientY: y });
    },
    up() { send(host, 'pointerup', { pointerId: 1, button: 0 }); },
    chordRelease() { send(host, 'mouseup', { button: 0 }); },
    key(code: string, repeat = false) { send(arena, 'keydown', { code, repeat }); },
  };
}

it('normalizes diagonal movement and cancels opposing inputs', () => {
  const diagonal = movement(new Set(['KeyW', 'KeyD']));
  expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(1);
  expect(movement(new Set(['KeyW', 'KeyS']))).toEqual({x:0,y:0});
});
it('maps eight directions at DPR 2 and retains aim at the origin', () => {
  const test = rig();
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    test.pointer('pointermove', 680 + Math.cos(angle) * 160, 470 + Math.sin(angle) * 160);
    expect(test.input.read(640, 360).aimX).toBeCloseTo(Math.cos(angle));
    expect(test.input.read(640, 360).aimY).toBeCloseTo(Math.sin(angle));
  }
  test.pointer('pointermove', 680, 470);
  expect(test.input.read(640,360).aimY).toBeCloseTo(-Math.SQRT1_2);
  test.input.dispose();
});
it('clears firing on cancellation and release outside, and suppresses repeated held movement', () => {
  const test = rig();
  test.pointer('pointerdown', 680, 50);
  expect(test.input.read(640,360).fire).toBe(false);
  test.pointer('pointerdown', 680, 470);
  test.pointer('pointermove', 0, 0);
  expect(test.input.read(640,360).fire).toBe(true);
  test.key('KeyD');
  test.up();
  expect(test.input.read(640,360)).toMatchObject({ fire:false, x:1 });
  test.pointer('pointerdown', 680, 470);
  test.chordRelease();
  expect(test.input.read(640,360).fire).toBe(false);
  test.pointer('pointerdown', 680, 470);
  test.pointer('lostpointercapture', 680, 470);
  expect(test.input.read(640,360).fire).toBe(false);
  test.key('KeyW');
  expect(test.input.read(640,360).y).toBe(-1);
  test.input.clear();
  test.key('KeyW', true);
  expect(test.input.read(640,360).y).toBe(0);
  test.disable();
  test.key('KeyW');
  expect(test.input.read(640,360).y).toBe(0);
  test.input.dispose();
});
