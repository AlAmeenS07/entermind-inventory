import { useEffect, useState } from 'react';

const TICK_MS = 1000;

// Milliseconds left until `deadline` (an ISO date), updated every second and never below 0.
// null means there is nothing to count down to, and returns 0.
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
      // Time is up: nothing left to update.
      if (current >= deadlineMs) {
        clearInterval(timer);
      }
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [deadlineMs]);

  const msLeft = deadlineMs === null ? 0 : Math.max(0, deadlineMs - now);
  return msLeft;
}
