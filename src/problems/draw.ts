import type { ArrayVisual, CellState, PointerColor, StepContext, Value, Visual } from '../types/trace';
import { formatValue } from '../engine/format';

/*
 * Small helpers for visualize(). They only draw values. They never compute an answer.
 *
 *   const a = array('nums', nums);
 *   pointer(a, 'l', l, 'blue');
 *   mark(a, range(l, r + 1, 'compare'));   // later marks win over earlier ones
 *   lift(a, l, r);
 *   return visual([a], message);
 */

/** A cell color for one index. */
export type Mark = [index: number, state: CellState];

/** Marks 0 .. n - 1 with one state. */
export const upTo = (n: number, state: CellState): Mark[] => range(0, n, state);

/** Marks from .. to - 1 with one state. */
export const range = (from: number, to: number, state: CellState): Mark[] =>
  Array.from({ length: Math.max(to - from, 0) }, (_, k) => [from + k, state]);

/** An array to draw. `label` defaults to the id. */
export function array(id: string, values: Value[], label = id): ArrayVisual {
  return { id, label, values };
}

/** Adds a pointer arrow. Does nothing when the index is undefined. */
export function pointer(a: ArrayVisual, name: string, index: number | undefined, color: PointerColor): ArrayVisual {
  if (index === undefined || Number.isNaN(index)) return a;
  (a.pointers ??= []).push({ name, index, color });
  return a;
}

/** Colors cells. A later mark for the same index wins. Indexes outside the array are ignored. */
export function mark(a: ArrayVisual, marks: Mark[]): ArrayVisual {
  const all = new Map<number, CellState>((a.cells ?? []).map((c) => [c.index, c.state]));
  for (const [i, state] of marks) if (i >= 0 && i < a.values.length) all.set(i, state);
  a.cells = [...all].map(([index, state]) => ({ index, state }));
  return a;
}

/** Lifts cells (the ones being read or compared now). Undefined and outside indexes are ignored. */
export function lift(a: ArrayVisual, ...indexes: (number | undefined)[]): ArrayVisual {
  const ok = indexes.filter((i): i is number => i !== undefined && i >= 0 && i < a.values.length);
  if (ok.length) a.lifted = [...new Set([...(a.lifted ?? []), ...ok])];
  return a;
}

/** "Returned 4", "Returned [1, 2]", "Returned \"abc\"". */
export function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${formatValue(ctx.returned)}`, tone: 'success' };
}

/** Builds the Visual. Leaves out missing arrays, and ends with "Returned …" on the last step. */
export function visual(ctx: StepContext, arrays: (ArrayVisual | undefined)[], message?: Visual['message']): Visual {
  const list = arrays.filter((a): a is ArrayVisual => a !== undefined);
  const msg = ctx.done ? returnedMessage(ctx) : message;
  return msg ? { arrays: list, message: msg } : { arrays: list };
}

/** A Map drawn as its values, with its keys under the cells. */
export function mapArray(id: string, map: Map<Value, Value>, label = id): ArrayVisual {
  const keys = [...map.keys()];
  return { id, label, values: [...map.values()], ids: keys.map(String), indexLabels: keys.map(String) };
}

/**
 * A binary search range on an array: pointers l, r and m, and the cells outside l..r dimmed (ruled out).
 * Pass undefined for any of them that does not exist yet.
 */
export function searchRange(a: ArrayVisual, l: number | undefined, r: number | undefined, m?: number): ArrayVisual {
  if (l === undefined || r === undefined) return a;
  pointer(a, 'l', l, 'blue');
  pointer(a, 'r', r, 'orange');
  mark(a, [...range(0, l, 'dim'), ...range(r + 1, a.values.length, 'dim')]);
  if (m !== undefined && m >= l && m <= r) {
    pointer(a, 'm', m, 'purple');
    mark(a, [[m, 'compare']]);
    lift(a, m);
  }
  return a;
}

export const LETTERS ='abcdefghijklmnopqrstuvwxyz'.split('');
