import { useCallback, useEffect, useState } from 'react';
import { getUserData, setUserData } from './userData';

function load<T>(key: string): T[] {
  const value = getUserData(key);
  return Array.isArray(value) ? (value as T[]) : [];
}

/** A list kept in user data (localStorage) under `key` (e.g. breakpoints per solution). */
export function useStoredList<T>(key: string): [T[], (update: (prev: T[]) => T[]) => void] {
  const [list, setList] = useState<T[]>(() => load<T>(key));

  useEffect(() => {
    setList(load<T>(key));
  }, [key]);

  const update = useCallback(
    (fn: (prev: T[]) => T[]) =>
      setList((prev) => {
        const next = fn(prev);
        setUserData(key, next);
        return next;
      }),
    [key],
  );

  return [list, update];
}
