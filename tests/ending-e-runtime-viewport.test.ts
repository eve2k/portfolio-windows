import { expect, it } from 'vitest';
import { fitViewport, worldPoint } from '../src/apps/ending-e/runtime/viewport';

it.each([[1920, 1080, 2], [1024, 900, 1], [640, 250, 1.25]])('round-trips logical coordinates at %i×%i DPR %f', (width, height, dpr) => {
  const view = fitViewport(width, height, dpr)!;
  const rect = {left: 85, top: 50};
  const point = worldPoint(view, rect, rect.left + view.left + 532 * view.scale, rect.top + view.top + 567 * view.scale);
  expect(point.x).toBeCloseTo(532);
  expect(point.y).toBeCloseTo(567);
  expect(point.inside).toBe(true);
  expect(view.pixelWidth).toBe(Math.round(view.cssWidth * dpr));
  expect(view.pixelHeight).toBe(Math.round(view.cssHeight * dpr));
});
it('excludes letterbox presses and rejects invalid viewports', () => {
  expect(worldPoint(fitViewport(700, 800, 2)!, {left:0,top:0}, 100, 100).inside).toBe(false);
  expect(fitViewport(0, 200, 1)).toBeUndefined();
  expect(fitViewport(700, 800, 0)).toBeUndefined();
});
