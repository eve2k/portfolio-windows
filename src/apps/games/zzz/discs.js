export const discSlots = [1, 2, 3, 4, 5, 6];

export function discSetEffects(gear) {
  const sets = new Map();
  for (const slot of discSlots) {
    const disc = gear.find(item => item.slot === slot);
    if (!disc?.name) continue;
    const set = sets.get(disc.name);
    sets.set(disc.name, { name: disc.name, nameVi: disc.nameVi, count: (set?.count ?? 0) + 1 });
  }
  return [...sets.values()].flatMap(({ count, ...set }) =>
    count >= 2 ? [{ ...set, pieces: count >= 4 ? 4 : 2 }] : []);
}
