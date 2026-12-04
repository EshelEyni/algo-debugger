import type { ArrayVisual, CellState, PointerColor, Scene, StepContext, Value, Visual } from '../types/trace';
import { formatValue, listNodes } from '../engine/format';
import { objectId } from '../engine/tracer';

/*
 * Small helpers for visualize(). They only draw values. They never compute an answer.
 *
 *   const a = array('nums', nums);
 *   pointer(a, 'l', l, 'blue');
 *   mark(a, range(l, r + 1, 'compare'));   // later marks win over earlier ones
 *   lift(a, l, r);
 *   return visual([a], message);
 *   return visual([a], message, scene);   // optional extra animation (see Scene in trace.ts)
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
export function visual(
  ctx: StepContext,
  arrays: (ArrayVisual | undefined)[],
  message?: Visual['message'],
  scene?: Scene,
): Visual {
  const list = arrays.filter((a): a is ArrayVisual => a !== undefined);
  const msg = ctx.done ? returnedMessage(ctx) : message;
  const v: Visual = msg ? { arrays: list, message: msg } : { arrays: list };
  if (scene) v.scene = scene;
  return v;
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

/** A linked list drawn as cells with arrows, plus a way to point at its nodes. */
export interface DrawnList {
  a: ArrayVisual;
  nodes: Record<string, Value>[];
  /** The index of a node in this list: null → the "null" spot after the last node, unknown → undefined. */
  at: (node: Value | undefined) => number | undefined;
  /** Puts a pointer on a node (or on "null"). Does nothing if the node is not in this list. */
  point: (name: string, node: Value | undefined, color: PointerColor) => DrawnList;
  /** Colors a node's cell. Does nothing if the node is not in this list. */
  paint: (node: Value | undefined, state: CellState) => DrawnList;
}

/**
 * Draws the list that starts at `head`: one cell per node, arrows between them, and "null" at the end
 * (or "↺ i" for a cycle). Cell ids are the node ids, so a node keeps its place in the animation when
 * the list is rewired.
 */
export function linkedList(id: string, head: Value | undefined, label = id): DrawnList {
  const { nodes, cycleTo } = head === undefined ? { nodes: [] as Record<string, Value>[], cycleTo: undefined } : listNodes(head);
  const a: ArrayVisual = {
    id,
    label,
    values: nodes.map((n) => n.val),
    ids: nodes.map((n, i) => objectId(n) ?? `${id}-${i}`),
    linked: true,
  };
  if (cycleTo !== undefined) a.cycleTo = cycleTo;
  // Nodes with a key (LRU Cache) show the value in the cell and the key under it.
  if (nodes.some((n) => 'key' in n)) a.indexLabels = nodes.map((n) => `key ${formatValue(n.key)}`);
  const indexOf = (node: Value | undefined) => {
    if (node === null) return nodes.length;
    const k = nodes.indexOf(node as Record<string, Value>);
    return k >= 0 ? k : undefined;
  };
  const drawn: DrawnList = {
    a,
    nodes,
    at: indexOf,
    point: (name, node, color) => {
      pointer(a, name, indexOf(node), color);
      return drawn;
    },
    paint: (node, state) => {
      const k = indexOf(node);
      if (k !== undefined) mark(a, [[k, state]]);
      return drawn;
    },
  };
  return drawn;
}

export const LETTERS ='abcdefghijklmnopqrstuvwxyz'.split('');
