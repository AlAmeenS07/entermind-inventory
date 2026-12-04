/**
 * useCountdown
 *
 * Milliseconds left until a deadline (an ISO date), updated every second, never below 0, and
 * stopping once the time is up. A null deadline means nothing to count down to (returns 0).
 */

import { useEffect, useState } from 'react';

const TICK_MS = 1000;

export function useCountdown(deadline: string | null): number {
  const deadlineMs = deadline ? Date.parse(deadline) : null;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (deadlineMs === null) {
      return;
    }
    setNow(Date.now());
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= deadlineMs) {
        clearInterval(timer);
      }
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [deadlineMs]);

  const msLeft = deadlineMs === null ? 0 : Math.max(0, deadlineMs - now);
  return msLeft;
}
