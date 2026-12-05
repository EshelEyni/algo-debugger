import type { ArrayVisual, CellState, GridVisual, PointerColor, Value } from '../types/trace';
import { array, gridView, lift, mark, pointer } from './draw';

/*
 * Helpers for the dynamic programming problems: a 1-D dp row and a 2-D dp table,
 * with the cell being filled and the cells it reads. Also lineOf, to find a code line by its text.
 */

/** ∞ and -∞ as short text. Other values stay as they are. */
export const inf = (x: Value): Value => (x === Infinity ? '∞' : x === -Infinity ? '-∞' : x);

/** The 1-based number of the nth code line that contains `text`. Throws if there is none, so a typo shows at once. */
export function lineOf(code: string, text: string, nth = 1): number {
  const lines = code.split('\n');
  let seen = 0;
  for (let k = 0; k < lines.length; k++) {
    if (lines[k].includes(text) && ++seen === nth) return k + 1;
  }
  throw new Error(`lineOf: no line ${nth} with "${text}"`);
}

/** True when k is an index of a list of length n. */
const inside = (k: number | undefined, n: number): k is number => k !== undefined && k >= 0 && k < n;

/**
 * A dp row. `at` is the cell being filled (active, with a pointer named `atName`).
 * `reads` are the cells it is built from (compare). `dim` cells are not used yet or never.
 */
export function dpRow(
  id: string,
  values: Value[],
  label: string,
  opts: { at?: number; atName?: string; reads?: (number | undefined)[]; dim?: (k: number) => boolean; good?: (k: number, v: Value) => boolean; labels?: string[]; color?: PointerColor } = {},
): ArrayVisual {
  const a = array(id, values.map(inf), label);
  if (opts.labels) a.indexLabels = opts.labels;
  if (values.length >= 10) a.compact = true;
  const marks: [number, CellState][] = [];
  values.forEach((v, k) => {
    if (opts.dim?.(k)) marks.push([k, 'dim']);
    else if (opts.good?.(k, v)) marks.push([k, 'match']);
  });
  for (const r of opts.reads ?? []) if (inside(r, values.length)) marks.push([r, 'compare']);
  if (inside(opts.at, values.length)) marks.push([opts.at, 'active']);
  mark(a, marks);
  if (inside(opts.at, values.length)) pointer(a, opts.atName ?? 'i', opts.at, opts.color ?? 'blue');
  lift(a, ...(opts.reads ?? []).filter((r) => inside(r, values.length)), inside(opts.at, values.length) ? opts.at : undefined);
  return a;
}

/**
 * A dp table. `at` is the cell being filled; `reads` are the cells it is built from.
 * `dim(r, c)` fades cells that are not filled yet or not used.
 */
export function dpTable(
  id: string,
  table: Value[][],
  label: string,
  opts: {
    at?: [number | undefined, number | undefined];
    atName?: string;
    reads?: [number, number][];
    dim?: (r: number, c: number) => boolean;
    good?: (r: number, c: number, v: Value) => boolean;
    show?: (v: Value) => Value;
  } = {},
): GridVisual {
  const [ar, ac] = opts.at ?? [undefined, undefined];
  const readSet = new Set((opts.reads ?? []).map(([r, c]) => `${r},${c}`));
  return gridView(id, table, {
    label,
    show: opts.show ?? inf,
    at: { r: ar, c: ac },
    atName: opts.atName,
    state: (r, c, v) => {
      if (r === ar && c === ac) return 'active';
      if (readSet.has(`${r},${c}`)) return 'compare';
      if (opts.dim?.(r, c)) return 'dim';
      if (opts.good?.(r, c, v)) return 'match';
      return undefined;
    },
  });
}

/** A small row of named values, e.g. [prev, cur, next]. A value that does not exist yet shows as "?". */
export function windowRow(id: string, label: string, named: [string, Value][], active?: string): ArrayVisual {
  const a = array(id, named.map(([, v]) => (v === undefined ? '?' : inf(v))), label);
  a.indexLabels = named.map(([n]) => n);
  const k = named.findIndex(([n]) => n === active);
  if (k >= 0) {
    mark(a, [[k, 'active']]);
    lift(a, k);
  }
  return a;
}
