import type { Value } from '../types/trace';
import { array, lift, mark, pointer, range } from './draw';

/*
 * Helpers for design problems (a class with methods). The app steps one function, so a solution is a function
 * that runs a list of calls, like the problem's examples (see LRU Cache):
 *   ops  = ["Trie", "insert", "search", ...]
 *   args = [[], ["dog"], ["dog"], ...]
 */

/** The list of calls, with a pointer on the current one (loop variable i) and its arguments below each call. */
export function callsArray(vars: Record<string, Value>, label = 'calls (arguments below)') {
  const ops = vars.ops as string[];
  const args = vars.args as Value[][];
  const i = vars.i as number | undefined;
  const a = { ...array('calls', ops, label), indexLabels: args.map((x) => x.map((y) => (Array.isArray(y) ? `[${y.join(',')}]` : String(y))).join(', ')) };
  pointer(a, 'i', i, 'blue');
  if (i !== undefined && i < ops.length) {
    mark(a, [...range(0, i, 'done'), [i, 'active']]);
    lift(a, i);
  }
  return a;
}

/** The answers so far: out[k] belongs to call k. */
export function outArray(vars: Record<string, Value>) {
  const out = vars.out as Value[] | undefined;
  return out ? array('out', out) : undefined;
}
