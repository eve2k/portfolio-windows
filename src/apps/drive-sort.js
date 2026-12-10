export const unsorted = { key: null, dir: 'asc' };

export function sortEntries(entries, { key, dir }, locale = 'en') {
  if (!key) return entries;
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const direction = dir === 'desc' ? -1 : 1;

  return [...entries].sort((a, b) => {
    const folders = Number(b.kind === 'folder') - Number(a.kind === 'folder');
    if (folders) return folders;
    if (key === 'name') return direction * collator.compare(a.name, b.name);
    const left = a[key];
    const right = b[key];
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    return direction * (key === 'size' ? left - right : Date.parse(left) - Date.parse(right));
  });
}

export function nextSort(current, key) {
  if (current.key !== key) return { key, dir: 'asc' };
  return current.dir === 'asc' ? { key, dir: 'desc' } : unsorted;
}
