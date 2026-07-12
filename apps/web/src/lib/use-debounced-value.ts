import { useEffect, useState } from "react";

/** Arama girdisini debounce eder; her tuş vuruşunda sorgu göndermeyi önler (spec §23/§16). */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeout);
  }, [value, delayMs]);

  return debounced;
}
