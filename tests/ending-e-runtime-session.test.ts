import { afterEach, expect, it, vi } from 'vitest';
import { prepareRuntime } from '../src/apps/ending-e/runtime/prepare';
import type { Renderer } from '../src/apps/ending-e/runtime/frame';

afterEach(() => vi.unstubAllGlobals());

function rig() {
  const controller = new AbortController();
  let width = 800;
  let observer: (() => void) | undefined;
  let pending: ((time: number) => void) | undefined;
  let eligible = true;
  const disconnect = vi.fn();
  const append = vi.fn();
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { observer = callback; }
    observe() {}
    disconnect = disconnect;
  });
  vi.stubGlobal('window', Object.assign(new EventTarget(), {
    devicePixelRatio: 2,
    matchMedia: () => new EventTarget(),
  }));
  const arena = Object.assign(new EventTarget(), {
    getBoundingClientRect: () => ({width,height:450,left:0,top:0}), append,
  }) as unknown as HTMLElement;
  const reportFailure = vi.fn();
  const renderer = {
    surface: {setAttribute: vi.fn()}, draw: vi.fn(), resize: vi.fn(), dispose: vi.fn(),
  };
  const context = {
    id:Symbol(), signal:controller.signal, arena, reportFailure, canRun: () => eligible,
    getEffects: () => ({reducedMotion:false,reduceFlashing:false}), acquireAudio: vi.fn(),
  };
  const scheduler = {
    request(callback: (time: number) => void) { expect(pending).toBeUndefined(); pending=callback; return 1; },
    cancel() { pending=undefined; },
  };
  return { controller,context,scheduler,renderer,append,disconnect,reportFailure,
    get pending() { return pending; },
    setWidth(value: number) { width=value; observer?.(); },
    frame(time: number) {const draw=pending;pending=undefined;draw?.(time);},
    setEligible(value: boolean) {eligible=value;},
  };
}

it('releases the one scheduler and observer across ten cycles', async () => {
  for(let i=0;i<10;i++){
    const test=rig();
    const consumer=await prepareRuntime(test.context,()=>test.renderer as unknown as Renderer,test.scheduler);
    consumer.resume(); consumer.resume();
    test.frame(0); test.frame(17);
    expect(test.renderer.draw).toHaveBeenCalledTimes(2);
    consumer.suspend(); test.frame(2000);
    expect(test.renderer.draw).toHaveBeenCalledTimes(2);
    consumer.resume(); test.frame(2000);
    expect(test.renderer.draw.mock.lastCall?.[0].tick).toBe(1);
    test.controller.abort();
    consumer.dispose();
    test.setWidth(1000);
    expect(test.pending).toBeUndefined();
    expect(test.renderer.dispose).toHaveBeenCalledTimes(1);
    expect(test.disconnect).toHaveBeenCalledTimes(1);
    expect(test.context.acquireAudio).not.toHaveBeenCalled();
  }
});

it('suppresses zero-size work and restarts without skipped wall time', async () => {
  const test=rig();
  const consumer=await prepareRuntime(test.context,()=>test.renderer as unknown as Renderer,test.scheduler);
  consumer.resume(); test.frame(0);
  test.setWidth(0); test.frame(5000);
  expect(test.renderer.draw).toHaveBeenCalledTimes(1);
  expect(test.pending).toBeUndefined();
  test.setWidth(800); test.frame(6000);
  expect(test.renderer.draw.mock.lastCall?.[0].tick).toBe(0);
  consumer.dispose();
});

it('cleans a late renderer after close and propagates active renderer failure once', async () => {
  const old=rig();
  const deferred=Promise.withResolvers<Renderer>();
  const pending=prepareRuntime(old.context,()=>deferred.promise,old.scheduler);
  old.controller.abort();
  deferred.resolve(old.renderer as unknown as Renderer);
  await expect(pending).rejects.toHaveProperty('name','AbortError');
  expect(old.renderer.dispose).toHaveBeenCalledTimes(1);
  expect(old.append).not.toHaveBeenCalled();
  const test=rig();
  const consumer=await prepareRuntime(test.context,()=>test.renderer as unknown as Renderer,test.scheduler);
  test.renderer.draw.mockImplementation(()=>{throw Error('renderer');});
  consumer.resume();test.frame(0);
  expect(test.reportFailure).toHaveBeenCalledTimes(1);
  expect(test.renderer.dispose).toHaveBeenCalledTimes(1);
  expect(test.pending).toBeUndefined();
});
