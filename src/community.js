import { useEffect, useState } from 'react';

const temporaryIds = new Map();

export function browserId(storage, key) {
  try {
    const store = window[storage];
    const stored = store.getItem(key);
    if (stored) return stored;
    const id = crypto.randomUUID();
    store.setItem(key, id);
    return id;
  } catch {
    if (!temporaryIds.has(key)) temporaryIds.set(key, crypto.randomUUID());
    return temporaryIds.get(key);
  }
}

export function useVisits() {
  const [count, setCount] = useState();

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const key = 'eve2k-visitor';
        const getVisitor = () => browserId('localStorage', key);
        const visitor = await (navigator.locks?.request(key, getVisitor).catch(getVisitor) ?? getVisitor());
        if (controller.signal.aborted) return;
        const response = await fetch('/api/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitor }),
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!controller.signal.aborted && Number.isSafeInteger(data.count)) setCount(data.count);
      } catch { /* Leave the count unavailable until a request succeeds. */ }
      finally { pending = false; }
    }
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return count;
}
