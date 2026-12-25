import { expect, it, vi } from 'vitest';
import { createClock } from '../src/apps/ending-e/runtime/clock';

function rig() {
  let pending: ((time: number) => void) | undefined;
  const step = vi.fn(), draw = vi.fn();
  const clock = createClock({
    request(callback) { expect(pending).toBeUndefined(); pending = callback; return 1; },
    cancel() { pending = undefined; },
  }, step, draw);
  return { clock, step, draw, get pending() { return pending; }, frame(time: number) {
    const callback = pending;
    pending = undefined;
    callback?.(time);
  } };
}

it.each([30, 60, 120, 144])('advances 60 ticks at %i Hz', hz => {
  const test = rig();
  test.clock.start();
  test.clock.start();
  for (let i = 0; i <= hz; i++) test.frame(i * 1000 / hz);
  expect(test.step).toHaveBeenCalledTimes(60);
  expect(test.clock.droppedTicks).toBe(0);
  expect(test.draw.mock.calls.every(([alpha]) => alpha >= 0 && alpha <= 1)).toBe(true);
});

it('caps catch-up, counts whole dropped ticks and rejects stale callbacks', () => {
  const test = rig();
  test.clock.start();
  test.frame(0);
  test.frame(1001);
  expect(test.step).toHaveBeenCalledTimes(5);
  expect(test.clock.droppedTicks).toBe(55);
  expect(test.draw.mock.lastCall![0]).toBeCloseTo(.06);
  const stale = test.pending!;
  test.clock.stop();
  test.clock.start();
  stale(5000);
  test.frame(10000);
  expect(test.step).toHaveBeenCalledTimes(5);
  test.clock.stop();
  expect(test.pending).toBeUndefined();
});
