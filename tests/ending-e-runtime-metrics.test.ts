import { expect, it } from 'vitest';
import { percentile, summarize } from '../benchmarks/ending-e/src/metrics';

it('counts missed display opportunities relative to measured cadence', () => {
  const summary=summarize([16.7,16.7,33.4,50.1,16.7],16.7);
  expect(summary.missed).toBe(3);
  expect(summary.missedPercent).toBe(37.5);
  expect(summary.p95).toBe(50.1);
});
it('reports unavailable percentile and FPS for no samples', () => {
  expect(percentile([],.95)).toBeNull();
  expect(summarize([],16.7).fps).toBeNull();
});
