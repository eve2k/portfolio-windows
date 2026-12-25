export function createMusicOwnership(suspend, restore) {
  let owner;
  let disposed = false;

  return {
    held: () => owner !== undefined,
    acquire(silence) {
      if (disposed || owner) return;
      let releasing = false;
      const lease = {
        silence,
        release() {
          if (owner !== lease || releasing) return;
          releasing = true;
          try {
            silence();
          } finally {
            if (owner === lease) owner = undefined;
          }
          if (!disposed) restore();
        },
      };
      owner = lease;
      suspend();
      return lease;
    },
    dispose() {
      disposed = true;
      const previous = owner;
      owner = undefined;
      previous?.silence();
    },
  };
}
