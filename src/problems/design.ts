import type { ArrayVisual, StepContext, Value } from '../types/trace';
import { array, lift, mark, pointer, range } from './draw';

/*
 * Drawing helpers for design problems. Each solution is a class, and a test case is a list of calls (see Min Stack):
 *   ops  = ["Trie", "insert", "search", ...]
 *   args = [[], ["dog"], ["dog"], ...]
 */

/** The calls of the test case, with a pointer on the running one and its arguments below each call. */
export function classCalls(ctx: StepContext, label = 'calls (arguments below)'): ArrayVisual {
  const ops = ctx.input.ops as string[];
  const args = ctx.input.args as Value[][];
  const a = { ...array('calls', ops, label), indexLabels: args.map((x) => x.map((y) => (Array.isArray(y) ? `[${y.join(',')}]` : String(y))).join(', ')) };
  if (ctx.done) return mark(a, range(0, ops.length, 'done'));
  const i = ctx.method?.index;
  if (i !== undefined) {
    pointer(a, 'now', i, 'blue');
    mark(a, [...range(0, i, 'done'), [i, 'active']]);
    lift(a, i);
  }
  return a;
}

/** What the calls returned so far. */
export const classResults = (ctx: StepContext): ArrayVisual =>
  array('results', ctx.done ? ((ctx.returned as Value[] | undefined) ?? []) : (ctx.method?.results ?? []), 'returned');

/** A field of the object (this.<name>), or undefined before the constructor has set it. */
export const field = <T extends Value>(ctx: StepContext, name: string) => (ctx.vars.this as Record<string, Value> | undefined)?.[name] as T | undefined;
