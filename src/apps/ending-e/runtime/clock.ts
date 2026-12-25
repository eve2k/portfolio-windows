export const stepMs = 1000 / 60;

export interface Scheduler {
  request(callback: (timestamp: number) => void): number;
  cancel(id: number): void;
}

export function createClock(scheduler: Scheduler, step: () => void, draw: (alpha: number) => void) {
  let frame: number | undefined;
  let generation = 0;
  let running = false;
  let previous: number | undefined;
  let credit = 0;
  let droppedTicks = 0;

  function schedule(token: number) {
    frame = scheduler.request(timestamp => {
      if (!running || token !== generation) return;
      frame = undefined;
      credit += previous === undefined ? 0 : Math.max(0, timestamp - previous);
      previous = timestamp;
      const available = Math.floor((credit + 1e-7) / stepMs);
      credit = Math.max(0, credit - available * stepMs);
      droppedTicks += Math.max(0, available - 5);
      for (let i = 0; i < Math.min(available, 5); i++) {
        step();
        if (!running || token !== generation) return;
      }
      draw(Math.min(1, credit / stepMs));
      if (running && token === generation) schedule(token);
    });
  }

  return {
    start() {
      if (running) return;
      running = true;
      schedule(++generation);
    },
    stop() {
      running = false;
      generation++;
      if (frame !== undefined) scheduler.cancel(frame);
      frame = previous = undefined;
      credit = 0;
    },
    get droppedTicks() { return droppedTicks; },
  };
}
