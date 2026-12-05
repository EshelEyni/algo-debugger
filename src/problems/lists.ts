import type { ArrayVisual, Value } from '../types/trace';
import { array, mark } from './draw';

/*
 * Helpers for problems whose answer is a list of lists (Subsets, Permutations, Combination Sum, …).
 */

/** "[1, 2]" for an array, the string itself for a string. */
export const short = (x: Value): string => (Array.isArray(x) ? `[${x.map(short).join(',')}]` : String(x));

/** A list of lists drawn as one cell per inner list, e.g. res = [[], [1], [1, 2]]. The newest one can be marked. */
export function listOfLists(id: string, lists: Value[] | undefined, label: string, markLast = false): ArrayVisual | undefined {
  if (!lists) return undefined;
  const a = { ...array(`${id}-lists`, lists.map(short), label), compact: true };
  if (markLast && lists.length) mark(a, [[lists.length - 1, 'match']]);
  return a;
}
