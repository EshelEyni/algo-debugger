import { useCallback, useState } from 'react';
import type { Language } from '../types/trace';
import { getUserData, setUserData } from './userData';

/**
 * The problems you marked as studied. You mark them yourself (the button in the top bar),
 * and you can clear all marks (Reset in the explorer). Saved in user data (localStorage), so it survives restarts.
 */

const KEY = 'studied:v1';
/** Older versions marked a problem studied by itself, once every test case was stepped to the end. */
const OLD_KEY = 'progress:v1';

/**
 * Storage key for one solution of a problem, used for breakpoints and watches. The first solution
 * uses the bare problem id, so data saved before solutions existed still loads.
 * Python has its own key, because its lines and expressions are different.
 */
export function solutionKey(problemId: string, solutionIndex: number, language: Language = 'javascript'): string {
  const key = solutionIndex === 0 ? problemId : `${problemId}/${solutionIndex}`;
  return language === 'python' ? `${key}@python` : key;
}

function load(): Set<string> {
  // The old automatic marks are not carried over: marking is manual now.
  setUserData(OLD_KEY, undefined);
  const value = getUserData(KEY);
  return new Set(Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : []);
}

export function useProgress() {
  const [studied, setStudied] = useState<ReadonlySet<string>>(load);

  const save = (next: Set<string>) => {
    setUserData(KEY, [...next].sort());
    return next;
  };

  /** Marks a problem as studied, or removes the mark. */
  const toggleStudied = useCallback((id: string) => {
    setStudied((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return save(next);
    });
  }, []);

  /** Removes every mark. */
  const resetStudied = useCallback(() => setStudied(save(new Set())), []);

  return { studied, toggleStudied, resetStudied };
}
