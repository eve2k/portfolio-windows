export function percentile(values: readonly number[], proportion: number) {
  if (!values.length) return null;
  const sorted = [...values].sort((a,b) => a-b);
  return sorted[Math.max(0,Math.min(sorted.length-1,Math.ceil(sorted.length * proportion)-1))];
}

export function summarize(intervals: readonly number[], nominal: number) {
  const total = intervals.reduce((sum,value)=>sum+value,0);
  const missed = intervals.reduce((sum,value)=>sum+Math.max(0,Math.round(value/nominal)-1),0);
  return {
    fps: total ? intervals.length * 1000 / total : null,
    p50: percentile(intervals,.5), p95: percentile(intervals,.95), p99: percentile(intervals,.99),
    missed, missedPercent: intervals.length ? missed * 100 / (intervals.length + missed) : null,
  };
}
