import { useCallback, useState } from 'react';
import { getUserData, setUserData } from './userData';

/**
 * The best interview-question score per problem. Saved in user data (localStorage), so it survives restarts.
 * Separate from "Mark as studied" on purpose.
 */

const KEY = 'quiz:v1';

export interface QuizScore {
  best: number;
  total: number;
}

type Scores = Record<string, QuizScore>;

function load(): Scores {
  const value = getUserData(KEY);
  const out: Scores = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  for (const [id, s] of Object.entries(value as Record<string, unknown>)) {
    if (!s || typeof s !== 'object') continue;
    const { best, total } = s as Record<string, unknown>;
    if (typeof best === 'number' && typeof total === 'number') out[id] = { best, total };
  }
  return out;
}

export function useQuizScores() {
  const [scores, setScores] = useState<Scores>(load);

  /** Records a finished attempt. Keeps the higher score. */
  const recordScore = useCallback((id: string, score: number, total: number) => {
    setScores((prev) => {
      const old = prev[id];
      if (old && old.best >= score && old.total === total) return prev;
      const next = { ...prev, [id]: { best: Math.max(old?.best ?? 0, score), total } };
      setUserData(KEY, next);
      return next;
    });
  }, []);

  return { scores, recordScore };
}

/**
 * The best score to show against the current number of questions.
 * If questions were added or removed, the old best is kept but capped at the new total.
 */
export function bestOf(score: QuizScore | undefined, total: number): number | undefined {
  return score === undefined ? undefined : Math.min(score.best, total);
}
