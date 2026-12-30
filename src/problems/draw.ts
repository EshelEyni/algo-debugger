import type { ArrayVisual, CellState, GraphVisual, GridVisual, PointerColor, Scene, StepContext, Value, Visual } from '../types/trace';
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

/** For a line that pushes to an array: the array with its new last item, in green. */
export function afterPush(ctx: StepContext, name: string): ArrayVisual | undefined {
  const values = ctx.next?.[name];
  if (!Array.isArray(values) || values.length === 0) return undefined;
  const a = { ...array(name, values), pushed: true };
  mark(a, [[values.length - 1, 'match']]);
  return a;
}

/**
 * One variable as a box, e.g. a number or a string. While it is undefined, the empty box keeps its place.
 * Values that follow each other share a line.
 */
export function value(name: string, v: Value | undefined): ArrayVisual {
  return { ...array(name, v === undefined ? [] : [v]), single: true, inline: true };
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

/** Builds the Visual from arrays and graphs. Leaves out missing ones, and ends with "Returned …" on the last step. */
export function visual(
  ctx: StepContext,
  items: (ArrayVisual | GraphVisual | GridVisual | undefined)[],
  message?: Visual['message'],
  scene?: Scene,
): Visual {
  const list = items.filter((a): a is ArrayVisual => a !== undefined && 'values' in a);
  const graphs = items.filter((a): a is GraphVisual => a !== undefined && 'nodes' in a);
  const grids = items.filter((a): a is GridVisual => a !== undefined && 'rows' in a);
  const msg = ctx.done ? returnedMessage(ctx) : message;
  const v: Visual = msg ? { arrays: list, message: msg } : { arrays: list };
  if (graphs.length) v.graphs = graphs;
  if (grids.length) v.grids = grids;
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

/**
 * A 2D grid. `at` is the current cell (r, c): it is lifted and gets a ring named `atName`.
 * `state` colors cells; `show` changes how a value is written (e.g. 2147483647 as ∞).
 */
export function gridView(
  id: string,
  grid: Value[][],
  opts: {
    label?: string;
    at?: { r: number | undefined; c: number | undefined };
    atName?: string;
    state?: (r: number, c: number, v: Value) => CellState | undefined;
    show?: (v: Value) => Value;
  } = {},
): GridVisual {
  const g: GridVisual = { id, label: opts.label ?? id, rows: opts.show ? grid.map((row) => row.map(opts.show!)) : grid };
  if (opts.state) {
    const cells: GridVisual['cells'] = [];
    grid.forEach((row, r) =>
      row.forEach((v, c) => {
        const st = opts.state!(r, c, v);
        if (st) cells.push({ r, c, state: st });
      }),
    );
    if (cells.length) g.cells = cells;
  }
  const r = opts.at?.r;
  const c = opts.at?.c;
  if (r !== undefined && c !== undefined && r >= 0 && c >= 0 && r < grid.length && c < (grid[r]?.length ?? 0)) {
    g.lifted = [{ r, c }];
    g.pointers = [{ name: opts.atName ?? `${r},${c}`, r, c, color: 'blue' }];
  }
  return g;
}

/** Colors one grid cell (a later call wins). Cells outside the grid are ignored. */
export function markCell(g: GridVisual, r: number | undefined, c: number | undefined, state: CellState): GridVisual {
  if (r === undefined || c === undefined || r < 0 || c < 0 || r >= g.rows.length || c >= (g.rows[r]?.length ?? 0)) return g;
  g.cells = [...(g.cells ?? []).filter((x) => x.r !== r || x.c !== c), { r, c, state }];
  return g;
}

/** Adds a named ring on a grid cell. Cells outside the grid are ignored. */
export function pointCell(g: GridVisual, name: string, r: number | undefined, c: number | undefined, color: PointerColor): GridVisual {
  if (r === undefined || c === undefined || r < 0 || c < 0 || r >= g.rows.length || c >= (g.rows[r]?.length ?? 0)) return g;
  (g.pointers ??= []).push({ name, r, c, color });
  return g;
}

/** A graph to draw, plus ways to color it and put tags on it. */
export interface DrawnGraph {
  g: GraphVisual;
  /** Colors a node. Unknown nodes are ignored. */
  paint: (node: Value | undefined, state: CellState) => DrawnGraph;
  /** Colors the edge a - b (either direction for an undirected graph). */
  paintEdge: (a: Value | undefined, b: Value | undefined, state: CellState) => DrawnGraph;
  /** Puts a tag on a node. Does nothing for an unknown node. */
  point: (name: string, node: Value | undefined, color: PointerColor) => DrawnGraph;
  /** Small text next to a node, e.g. "in 2". */
  note: (node: Value | undefined, text: string) => DrawnGraph;
  /** Small text on the edge a - b, e.g. its weight. */
  label: (a: Value | undefined, b: Value | undefined, text: string) => DrawnGraph;
}

/** A graph with these nodes and edges. Nodes are drawn on a circle in the order given. */
export function graph(id: string, label: string, nodes: Value[], edges: [Value, Value][], directed = false): DrawnGraph {
  const g: GraphVisual = {
    id,
    label,
    nodes: nodes.map((nd) => ({ id: nd as string | number, label: String(nd) })),
    edges: edges.map(([from, to]) => ({ from: from as string | number, to: to as string | number })),
  };
  if (directed) g.directed = true;
  const node = (x: Value | undefined) => g.nodes.find((nd) => nd.id === x);
  const drawn: DrawnGraph = {
    g,
    paint: (x, state) => {
      const nd = node(x);
      if (nd) nd.state = state;
      return drawn;
    },
    paintEdge: (a, b, state) => {
      for (const e of g.edges) {
        if ((e.from === a && e.to === b) || (!directed && e.from === b && e.to === a)) e.state = state;
      }
      return drawn;
    },
    point: (name, x, color) => {
      if (node(x)) (g.pointers ??= []).push({ name, node: x as string | number, color });
      return drawn;
    },
    note: (x, text) => {
      const nd = node(x);
      if (nd) nd.note = text;
      return drawn;
    },
    label: (a, b, text) => {
      for (const e of g.edges) {
        if ((e.from === a && e.to === b) || (!directed && e.from === b && e.to === a)) e.label = text;
      }
      return drawn;
    },
  };
  return drawn;
}
