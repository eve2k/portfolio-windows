const symbols = [
  [/\bHP\b/i, 'M12 3C9 7 6 10 6 14a6 6 0 0 0 12 0c0-4-3-7-6-11Z'],
  [/\bATK\b/i, 'm5 19 4-4m-3-3 6 6m-3-3 3-8 7-2-2 7-8 3'],
  [/\b(DEF|Shield|Armor)\b/i, 'm12 3 7 3v5c0 4-3 7-7 10-4-3-7-6-7-10V6l7-3Z'],
  [/\b(CRIT|PEN)\b/i, 'M12 4v4m0 8v4M4 12h4m8 0h4M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z'],
  [/\bEnergy\b/i, 'm13 3-8 11h6l-1 7 9-11h-6l1-7Z'],
  [/\bAnomaly\b/i, 'm12 3 9 9-9 9-9-9 9-9Zm0 5v4m0 4h.01'],
  [/\b(Impact|Daze)\b/i, 'm12 3 2 6 6-2-3 5 4 5-6-1-3 5-2-5-6 1 4-5-3-5 5 2 2-6Z'],
];

export function StatIcon({ name }) {
  const path = symbols.find(([pattern]) => pattern.test(name))?.[1] ?? 'M5 17v-4m7 4V7m7 10V4';
  return <svg className="zzz-stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={path} />
  </svg>;
}
