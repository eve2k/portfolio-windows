import { describe, expect, it } from 'vitest';
import { discSetEffects } from '../src/apps/games/zzz/discs';

describe('ZZZ disc sets', () => {
  it('shows the highest active threshold for each set', () => {
    const gear = ['Sample A', 'Sample A', 'Sample A', 'Sample A', 'Sample B', 'Sample B']
      .map((name, index) => ({ name, nameVi: `Bộ ${name.at(-1)}`, slot: index + 1 }));
    expect(discSetEffects(gear)).toEqual([
      { name: 'Sample A', nameVi: 'Bộ A', pieces: 4 },
      { name: 'Sample B', nameVi: 'Bộ B', pieces: 2 },
    ]);
    expect(discSetEffects(gear.slice(0, 3))[0].pieces).toBe(2);
  });

  it('ignores empty names, invalid slots and duplicate entries for a slot', () => {
    expect(discSetEffects([
      { name: 'Sample', slot: 1 }, { name: 'Sample', slot: 1 }, { name: 'Sample', slot: 7 },
      { name: '', slot: 2 }, { name: '', slot: 3 },
    ])).toEqual([]);
  });
});
