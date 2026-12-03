import { useEffect, useState } from 'react';

// Returns the value only after it stopped changing for `delayMs`, e.g. so a search box sends one
// request when the user pauses typing instead of one per key press.
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
