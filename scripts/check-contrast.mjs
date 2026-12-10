import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/tokens.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries(
  [...css.matchAll(/--([\w-]+):\s*(#[\da-f]{6})\s*;/gi)].map(([, name, color]) => [name, color]),
);

function luminance(color) {
  const [red, green, blue] = [1, 3, 5].map(index => {
    const channel = Number.parseInt(color.slice(index, index + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return .2126 * red + .7152 * green + .0722 * blue;
}

function contrast(foreground, background) {
  const levels = [luminance(foreground), luminance(background)];
  return (Math.max(...levels) + .05) / (Math.min(...levels) + .05);
}

const pairs = [
  ['panel-ink', 'panel-raised', 4.5],
  ['panel-ink', 'panel-selected', 4.5],
  ['panel-muted', 'panel-raised', 4.5],
  ['panel-muted', 'panel-hover', 4.5],
  ['panel-muted', 'panel-selected', 4.5],
  ['accent-text', 'panel-raised', 4.5],
  ['accent-text', 'panel-selected', 4.5],
  ['#ffffff', 'accent', 4.5],
  ['#ffffff', 'accent-deep', 4.5],
  ['field-edge', 'panel-raised', 3],
];

for (const [foreground, background, threshold] of pairs) {
  const ink = tokens[foreground] ?? foreground;
  const surface = tokens[background];
  if (!ink.startsWith('#') || !surface) throw new Error(`Missing hex color: ${foreground} / ${background}`);
  const ratio = contrast(ink, surface);
  const passed = ratio >= threshold;
  console.log(`${passed ? 'OK' : 'FAIL'} ${foreground} / ${background}: ${ratio.toFixed(2)} (min ${threshold})`);
  if (!passed) process.exitCode = 1;
}
