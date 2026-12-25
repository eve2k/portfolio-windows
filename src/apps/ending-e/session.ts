export type Phase = 'ready' | 'starting' | 'running' | 'paused' | 'failed';

export interface SessionConsumer {
  resume(): void;
  suspend(): void;
  clearInput(): void;
  dispose(): void;
}

export interface AudioLease {
  release(): void;
}

export interface SessionContext {
  readonly id: symbol;
  readonly signal: AbortSignal;
  readonly arena: HTMLElement;
  canRun(): boolean;
  getEffects(): { reducedMotion: boolean; reduceFlashing: boolean };
  acquireAudio(silence: () => void): AudioLease | undefined;
  reportFailure(): void;
}

export type PrepareSession = (context: SessionContext) => SessionConsumer | Promise<SessionConsumer>;

export function createSession(
  prepare: (signal: AbortSignal) => SessionConsumer | Promise<SessionConsumer>,
  onChange: (phase: Phase) => void,
) {
  const id = Symbol('ending-e');
  const controller = new AbortController();
  let phase: Phase = 'ready';
  let consumer: SessionConsumer | undefined;
  let pending: Promise<void> | undefined;

  function setPhase(next: Phase) {
    phase = next;
    onChange(next);
  }

  function resume() {
    phase = 'running';
    consumer?.resume();
    if (phase === 'running' && !controller.signal.aborted) onChange(phase);
  }

  function dispose() {
    if (controller.signal.aborted) return;
    controller.abort();
    const previous = consumer;
    consumer = undefined;
    try {
      if (phase === 'running') {
        previous?.clearInput();
        previous?.suspend();
      }
    } finally {
      previous?.dispose();
    }
  }

  function fail() {
    if (controller.signal.aborted) return;
    try {
      dispose();
    } finally {
      setPhase('failed');
    }
  }

  return {
    id,
    signal: controller.signal,
    canRun: () => phase === 'running' && !controller.signal.aborted,
    start() {
      if (controller.signal.aborted || phase === 'running') return Promise.resolve();
      if (pending) return pending;
      if (consumer) {
        try {
          resume();
        } catch {
          fail();
        }
        return Promise.resolve();
      }
      setPhase('starting');
      pending = Promise.resolve().then(() => {
        if (!controller.signal.aborted) return prepare(controller.signal);
      }).then(next => {
        if (!next) return;
        if (controller.signal.aborted) next.dispose();
        else {
          consumer = next;
          if (phase === 'starting') resume();
        }
      }).catch(fail).finally(() => { pending = undefined; });
      return pending;
    },
    suspend() {
      if (controller.signal.aborted || (phase !== 'running' && phase !== 'starting')) return;
      setPhase('paused');
      try {
        consumer?.clearInput();
        consumer?.suspend();
      } catch {
        fail();
      }
    },
    clearInput() {
      if (phase === 'running' && !controller.signal.aborted) consumer?.clearInput();
    },
    fail,
    dispose,
  };
}
