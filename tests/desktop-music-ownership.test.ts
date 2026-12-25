import { expect, it, vi } from 'vitest';
import { createMusicOwnership } from '../src/desktop-music-ownership';

it('suspends before issuing authority and silences the owner before restoration', () => {
  const events: string[] = [];
  const ownership = createMusicOwnership(() => events.push('suspend'), () => events.push('restore'));
  const first = ownership.acquire(() => events.push('silence'));
  expect(events).toEqual(['suspend']);
  expect(ownership.acquire(vi.fn())).toBeUndefined();
  first?.release();
  first?.release();
  expect(events).toEqual(['suspend', 'silence', 'restore']);
});

it('leaves a newer lease alone and restores according to the latest intent', () => {
  let wantsPlayback = true;
  const restore = vi.fn();
  const ownership = createMusicOwnership(vi.fn(), () => { if (wantsPlayback) restore(); });
  const first = ownership.acquire(vi.fn());
  wantsPlayback = false;
  first?.release();
  expect(restore).not.toHaveBeenCalled();
  const second = ownership.acquire(vi.fn());
  first?.release();
  expect(ownership.held()).toBe(true);
  wantsPlayback = true;
  second?.release();
  expect(restore).toHaveBeenCalledTimes(1);
});

it('revokes the lease when the desktop unmounts without restarting the desktop track', () => {
  const restore = vi.fn();
  const silence = vi.fn();
  const ownership = createMusicOwnership(vi.fn(), restore);
  const owner = ownership.acquire(silence);
  ownership.dispose();
  owner?.release();
  expect(silence).toHaveBeenCalledTimes(1);
  expect(restore).not.toHaveBeenCalled();
  expect(ownership.acquire(silence)).toBeUndefined();
  expect(ownership.held()).toBe(false);
});
