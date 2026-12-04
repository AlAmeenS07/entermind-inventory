/**
 * useDebouncedValue
 *
 * Returns the value only after it has stopped changing for `delayMs`, so a search box sends one
 * request when the user pauses typing instead of one per key press.
 */

import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
