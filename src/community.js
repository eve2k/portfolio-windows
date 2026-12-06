import { useEffect, useState } from 'react';
import { vietnamDay } from '../shared/community';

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
  const [visits, setVisits] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      const today = vietnamDay.format(new Date());
      setVisits(current => current?.day === today ? current : null);
      try {
        const session = browserId('sessionStorage', 'eve2k-visit-session');
        const response = await fetch('/api/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session }),
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!controller.signal.aborted && Number.isSafeInteger(data.count)) setVisits(data);
      } catch { /* Leave the count unavailable until a request succeeds. */ }
      finally { pending = false; }
    }
    function schedule() {
      refresh();
      // Vietnam uses UTC+7 year-round. Refresh on the minute, including midnight.
      timer = window.setTimeout(schedule, 60_000 - Date.now() % 60_000);
    }
    let timer;
    schedule();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return visits?.count;
}
