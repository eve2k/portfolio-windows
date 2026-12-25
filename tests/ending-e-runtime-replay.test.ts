import { expect, it } from 'vitest';
import { createClock } from '../src/apps/ending-e/runtime/clock';
import { createFixture } from '../src/apps/ending-e/runtime/fixture';

function replay(hz: number) {
  let next: (time: number) => void;
  const fixture = createFixture();
  const clock = createClock({
    request(fn) { next = fn; return 1; }, cancel() {},
  }, () => {
    const tick = fixture.snapshot().tick;
    fixture.step({ x: tick < 60 ? 1 : -1, y: 0, aimX: 0, aimY: -1, fire: tick < 91 });
  }, alpha => { fixture.frame(alpha); });
  clock.start();
  for (let i = 0; i <= 2 * hz; i++) next!(i * 1000 / hz);
  return { state: fixture.snapshot(), frame: fixture.frame(1) };
}

it.each([30, 120, 144])('produces the same state and shot cadence at %d Hz', hz => {
  expect(replay(hz)).toEqual(replay(60));
  expect(replay(hz).state.fired).toBe(16);
});

it('reuses fixture slots and stops spawning when input clears', () => {
  const fixture = createFixture();
  for (let i = 0; i < 2000; i++) fixture.step({x:0,y:0,aimX:1,aimY:0,fire:true});
  expect(fixture.frame(1).sprites.length).toBeLessThanOrEqual(65);
  const { fired } = fixture.snapshot();
  for (let i = 0; i < 90; i++) fixture.step({x:0,y:0,aimX:1,aimY:0,fire:false});
  expect(fixture.snapshot().fired).toBe(fired);
  expect(fixture.frame(1).sprites).toHaveLength(1);
});

it('hashes the canonical benchmark frames independently of adapter access order', async () => {
  const {createScenario, frameHash}=await import('../benchmarks/ending-e/src/scenario');
  for (const load of [500,1000,2000,5000]) {
    const first=createScenario(load);
    const second=createScenario(load);
    second(410);
    expect(frameHash(first(454))).toBe(frameHash(second(454)));
    expect(first(454).sprites.filter(item=>item.kind==='projectile')).toHaveLength(load);
  }
});
