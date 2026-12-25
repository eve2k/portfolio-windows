import type { PrepareSession, SessionContext } from '../session';
import { createCanvasRenderer } from './canvas-renderer';
import { createClock, type Scheduler } from './clock';
import { createFixture } from './fixture';
import type { Renderer } from './frame';
import { bindInput } from './input';
import { observeViewport, type Viewport } from './viewport';

const browserScheduler: Scheduler = {
  request: callback => requestAnimationFrame(callback),
  cancel: id => cancelAnimationFrame(id),
};

export async function prepareRuntime(
  context: SessionContext,
  makeRenderer: () => Renderer | Promise<Renderer> = createCanvasRenderer,
  scheduler = browserScheduler,
) {
  const { arena, signal } = context;
  signal.throwIfAborted();
  const renderer = await makeRenderer();
  let resized = true;
  let view: Viewport | undefined;
  let active = false;
  let disposed = false;
  let input: ReturnType<typeof bindInput> | undefined;
  let disconnect: (() => void) | undefined;
  const fixture = createFixture();
  const eligible = () => active && !!view && !disposed && !signal.aborted && context.canRun();
  function fail() {
    dispose();
    if (!signal.aborted) context.reportFailure();
  }
  const clock = createClock(scheduler, () => {
    if (!eligible()) { clock.stop(); return; }
    if (input) fixture.step(input.read(fixture.x, fixture.y));
  }, alpha => {
    if (!eligible() || !view) { clock.stop(); return; }
    try {
      if (resized) {
        renderer.resize(view);
        resized = false;
      }
      const preferences = context.getEffects();
      renderer.draw(fixture.frame(alpha), preferences.reducedMotion || preferences.reduceFlashing);
    } catch { fail(); }
  });

  function suspend() {
    active = false;
    clock.stop();
    input?.clear();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    suspend();
    signal.removeEventListener('abort', dispose);
    input?.dispose();
    disconnect?.();
    renderer.dispose();
  }

  try {
    signal.throwIfAborted();
    renderer.surface.className = 'ending-e-surface';
    renderer.surface.setAttribute('aria-hidden', 'true');
    arena.append(renderer.surface);
    input = bindInput(arena, eligible);
    disconnect = observeViewport(arena, next => {
      if (disposed || signal.aborted) return;
      if (view && next && view.pixelWidth === next.pixelWidth && view.pixelHeight === next.pixelHeight &&
          view.cssWidth === next.cssWidth && view.cssHeight === next.cssHeight &&
          view.left === next.left && view.top === next.top) return;
      view = next;
      resized = true;
      if (eligible()) clock.start();
      else if (!view) {
        clock.stop();
        input?.clear();
      }
    });
    signal.addEventListener('abort', dispose, { once: true });
    return {
      resume() {
        if (disposed || active) return;
        active = true;
        input?.clear();
        if (eligible()) clock.start();
      },
      suspend,
      clearInput() { input?.clear(); },
      dispose,
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

export const prepare: PrepareSession = context => prepareRuntime(context);
