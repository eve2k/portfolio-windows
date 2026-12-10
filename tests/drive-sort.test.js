import { describe, expect, it } from 'vitest';
import { nextSort, sortEntries } from '../src/apps/drive-sort.js';

const folder = { name: 'Z folder', kind: 'folder', size: null, modified: null };
const small = { name: 'file2.txt', kind: 'file', size: 2, modified: '2025-02-01T00:00:00Z' };
const large = { name: 'file10.txt', kind: 'file', size: 10, modified: '2025-01-01T00:00:00Z' };
const missing = { name: 'unknown.txt', kind: 'file', size: null, modified: null };
const entries = [large, missing, small, folder];

describe('Explorer sort', () => {
  it('preserves API order when sort is off', () => {
    expect(sortEntries(entries, { key: null, dir: 'asc' })).toBe(entries);
  });

  it('sorts names numerically with folders first in both directions', () => {
    expect(sortEntries(entries, { key: 'name', dir: 'asc' }, 'vi')).toEqual([folder, small, large, missing]);
    expect(sortEntries(entries, { key: 'name', dir: 'desc' })).toEqual([folder, missing, large, small]);
    expect(entries).toEqual([large, missing, small, folder]);
  });

  it.each([
    ['size', small, large],
    ['modified', large, small],
  ])('sorts %s ascending and descending with missing values last', (key, first, second) => {
    expect(sortEntries(entries, { key, dir: 'asc' })).toEqual([folder, first, second, missing]);
    expect(sortEntries(entries, { key, dir: 'desc' })).toEqual([folder, second, first, missing]);
  });

  it('is stable for equivalent names and missing values', () => {
    const equal = { ...small, name: 'FILE2.txt', size: null };
    expect(sortEntries([equal, small], { key: 'name', dir: 'desc' })).toEqual([equal, small]);
    expect(sortEntries([missing, equal, small], { key: 'size', dir: 'desc' })).toEqual([small, missing, equal]);
  });

  it('cycles ascending, descending, and off; a new column starts ascending', () => {
    const ascending = nextSort({ key: null, dir: 'asc' }, 'name');
    const descending = nextSort(ascending, 'name');
    expect(ascending).toEqual({ key: 'name', dir: 'asc' });
    expect(descending).toEqual({ key: 'name', dir: 'desc' });
    expect(nextSort(descending, 'name')).toEqual({ key: null, dir: 'asc' });
    expect(nextSort(descending, 'size')).toEqual({ key: 'size', dir: 'asc' });
  });
});
