import { useCallback, useEffect, useState } from 'react';

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

/** A list kept in localStorage under `key` (e.g. breakpoints per problem). */
export function useStoredList<T>(key: string): [T[], (update: (prev: T[]) => T[]) => void] {
  const [list, setList] = useState<T[]>(() => load<T>(key));

  useEffect(() => {
    setList(load<T>(key));
  }, [key]);

  const update = useCallback(
    (fn: (prev: T[]) => T[]) =>
      setList((prev) => {
        const next = fn(prev);
        localStorage.setItem(key, JSON.stringify(next));
        return next;
      }),
    [key],
  );

  return [list, update];
}
