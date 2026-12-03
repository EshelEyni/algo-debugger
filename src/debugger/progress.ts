import { useCallback, useMemo, useState } from 'react';
import type { Problem } from '../types/trace';

/**
 * Which test cases you have stepped through to the end, per solution.
 * A problem counts as "studied" when every test case of every solution is done.
 * Saved in localStorage, so it survives restarts.
 */

const KEY = 'algo-debugger:progress:v1';

type Done = Record<string, number[]>;

/**
 * Storage key for one solution of a problem. The first solution uses the bare problem id,
 * so progress, breakpoints and watches saved before solutions existed still load.
 */
export function solutionKey(problemId: string, solutionIndex: number): string {
  return solutionIndex === 0 ? problemId : `${problemId}/${solutionIndex}`;
}

function load(): Done {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Done) : {};
  } catch {
    return {};
  }
}

export function useProgress(problems: Problem[]) {
  const [done, setDone] = useState<Done>(load);

  /** `key` comes from solutionKey(). */
  const markDone = useCallback((key: string, caseIndex: number) => {
    setDone((prev) => {
      if (prev[key]?.includes(caseIndex)) return prev;
      const next = { ...prev, [key]: [...(prev[key] ?? []), caseIndex].sort((a, b) => a - b) };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Storage may be blocked. Progress then lasts for this session only.
      }
      return next;
    });
  }, []);

  const studied = useMemo(
    () =>
      new Set(
        problems
          .filter((p) =>
            p.solutions.every((s, si) => s.cases.every((_, ci) => done[solutionKey(p.id, si)]?.includes(ci))),
          )
          .map((p) => p.id),
      ),
    [problems, done],
  );

  return { done, studied, markDone };
}
