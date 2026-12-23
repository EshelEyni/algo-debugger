import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { Language, Solution, SolutionSource, TestCase } from '../types/trace';
import { startPythonInBrowser } from '../engine/python/browser';
import { getPython, onPythonStatus, pythonStatus } from '../engine/python/runtime';
import { pythonPlaceholder, runPythonCase, runPythonSolution } from '../engine/python/solution';
import { getUserData, setUserData } from './userData';

const KEY = 'language';

/** The language you picked. It is kept when you open a problem that has no Python version yet. */
export function useLanguageChoice(): [Language, (language: Language) => void] {
  const [language, setLanguage] = useState<Language>(() => (getUserData(KEY) === 'python' ? 'python' : 'javascript'));
  const choose = useCallback((next: Language) => {
    setUserData(KEY, next);
    setLanguage(next);
    // Python failed to start before: picking it again is a retry.
    if (next === 'python' && pythonStatus().state === 'error') void startPythonInBrowser();
  }, []);
  return [language, choose];
}

/**
 * Runs a Python solution. Python itself is several megabytes, so it loads only when it is first needed.
 * Until then you get a placeholder with one step. `undefined` in gives `undefined` out.
 * `custom` are your own examples, as the JavaScript ran them. They come after the built-in test cases.
 */
export function usePythonSolution(src: SolutionSource | undefined, custom: TestCase[]): Solution | undefined {
  const status = useSyncExternalStore(onPythonStatus, pythonStatus);
  const needed = src !== undefined && status.state === 'idle';
  useEffect(() => {
    if (needed) void startPythonInBrowser();
  }, [needed]);

  return useMemo(() => {
    if (!src) return undefined;
    const python = getPython();
    const extra = custom.map((c) => ({ name: c.name, args: c.args!, expected: c.expected }));
    if (python) {
      const solution = runPythonSolution(python, src);
      return extra.length ? { ...solution, cases: [...solution.cases, ...extra.map((c) => runPythonCase(python, src, c))] } : solution;
    }
    return pythonPlaceholder(extra.length ? { ...src, cases: [...src.cases, ...extra] } : src, status.state === 'error' ? `Python could not start: ${status.message}` : 'Starting Python…');
  }, [src, status, custom]);
}
