import { describe, expect, it, vi } from 'vitest';
import { createSession, type SessionConsumer } from '../src/apps/ending-e/session';

function fixture() {
  return { resume: vi.fn(), suspend: vi.fn(), clearInput: vi.fn(), dispose: vi.fn() };
}

describe('Ending E sessions', () => {
  it('starts once and only resumes explicitly after suspension', async () => {
    const runtime = fixture();
    const prepare = vi.fn(async () => runtime);
    const session = createSession(prepare, vi.fn());
    const first = session.start();
    expect(session.start()).toBe(first);
    await first;
    session.suspend();
    session.suspend();
    expect(runtime.resume).toHaveBeenCalledTimes(1);
    expect(runtime.suspend).toHaveBeenCalledTimes(1);
    expect(runtime.clearInput).toHaveBeenCalledTimes(1);
    await session.start();
    expect(runtime.resume).toHaveBeenCalledTimes(2);
    expect(prepare).toHaveBeenCalledTimes(1);
  });

  it('disposes late consumers after close without reaching the reopened session', async () => {
    const late = fixture();
    const active = fixture();
    const changes = vi.fn();
    const deferred = Promise.withResolvers<SessionConsumer>();
    const old = createSession(() => deferred.promise, changes);
    const pending = old.start();
    await Promise.resolve();
    old.dispose();
    const current = createSession(async () => active, vi.fn());
    await current.start();
    deferred.resolve(late);
    await pending;
    expect(old.id).not.toBe(current.id);
    expect(changes.mock.calls).toEqual([['starting']]);
    expect(late.resume).not.toHaveBeenCalled();
    expect(late.dispose).toHaveBeenCalledTimes(1);
    expect(active.resume).toHaveBeenCalledTimes(1);
  });

  it('keeps an initialization result paused after host suspension', async () => {
    const runtime = fixture();
    const changes = vi.fn();
    const deferred = Promise.withResolvers<SessionConsumer>();
    const session = createSession(() => deferred.promise, changes);
    const pending = session.start();
    session.suspend();
    deferred.resolve(runtime);
    await pending;
    expect(changes.mock.calls).toEqual([['starting'], ['paused']]);
    expect(runtime.resume).not.toHaveBeenCalled();
    await session.start();
    expect(runtime.resume).toHaveBeenCalledTimes(1);
    session.dispose();
    session.dispose();
    expect(runtime.dispose).toHaveBeenCalledTimes(1);
  });

  it('disposes a partially started consumer and suppresses late failures after closure', async () => {
    const runtime = fixture();
    runtime.resume.mockImplementationOnce(() => { throw new Error('startup'); });
    const changes = vi.fn();
    await createSession(async () => runtime, changes).start();
    expect(runtime.dispose).toHaveBeenCalledTimes(1);
    expect(changes).toHaveBeenLastCalledWith('failed');

    const late = Promise.withResolvers<SessionConsumer>();
    const old = createSession(() => late.promise, changes);
    const pending = old.start();
    await Promise.resolve();
    old.dispose();
    late.reject(new Error('late'));
    await pending;
    expect(changes).toHaveBeenLastCalledWith('starting');
  });
});

it('advances the mount version when close and reopen are batched', async () => {
  const { initialWindowState, windowReducer } = await import('../src/window-state.js');
  const id = 'ending-e';
  const open = { type: 'open', id, limits: { width: 900, height: 700, minWidth: 310, minHeight: 200 } };
  const initial = windowReducer(initialWindowState, open);
  const closing = windowReducer(initial, { type: 'close', id, animated: true });
  const reopened = windowReducer(closing, open);
  expect(reopened.windows).toHaveLength(1);
  expect(reopened.windows[0].openVersion).not.toBe(initial.windows[0].openVersion);
  expect(windowReducer(reopened, open).windows[0].openVersion).toBe(reopened.windows[0].openVersion);
});
