import type { ArrayVisual, CellState, GraphVisual, PointerColor, Value } from '../types/trace';
import { isTreeNode, treeLevelOrder } from '../engine/format';
import { objectId } from '../engine/tracer';
import { graph } from './draw';

/*
 * Helpers for binary tree problems.
 *
 *   tree([1, 2, 3, null, 4])     LeetCode's level order → real nodes { val, left, right }
 *   levels(root)                  the other way: a tree → [1, 2, 3, null, 4]
 *   drawTree('root', 'root', root)   draws the tree: each node under its parent, in in-order columns
 *   heapTree('heap', 'heap', arr)    draws an array heap as the tree it stands for
 */

export type TNode = { val: Value; left: TNode | null; right: TNode | null };

/** NeetCode's TreeNode. Test cases use real instances, so the debugger shows "TreeNode {val: 1, left: TreeNode, …}". */
export class TreeNode {
  constructor(
    public val: Value,
    public left: TNode | null = null,
    public right: TNode | null = null,
  ) {}
}

/** A tree from LeetCode's level order. null means "no child here". */
export function tree(values: Value[]): TNode | null {
  if (values.length === 0 || values[0] === null) return null;
  const root: TNode = new TreeNode(values[0]);
  const queue = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const n = queue.shift()!;
    for (const side of ['left', 'right'] as const) {
      if (i < values.length && values[i] !== null) {
        n[side] = new TreeNode(values[i]);
        queue.push(n[side]!);
      }
      i++;
    }
  }
  return root;
}

/** A tree in LeetCode's level order: [1, 2, 3, null, 4]. */
export const levels = (root: Value) => treeLevelOrder(root);

/** NeetCode's TreeNode class. Solutions that create nodes add it after their function. */
export const TREE_NODE = `

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}`;

/** A drawn tree, plus ways to color it and put tags on it. Nodes are found by the node object itself. */
export interface DrawnTree {
  g: GraphVisual;
  /** Colors a node. Unknown nodes (and null) are ignored. */
  paint: (node: Value | undefined, state: CellState) => DrawnTree;
  /** Puts a tag above a node. */
  point: (name: string, node: Value | undefined, color: PointerColor) => DrawnTree;
  /** Small text under a node, e.g. "h 2". */
  note: (node: Value | undefined, text: string) => DrawnTree;
  /** Colors the edge from a node to its parent. */
  paintEdge: (child: Value | undefined, state: CellState) => DrawnTree;
  /** Every node, in level order. */
  nodes: Record<string, Value>[];
}

type Shape = { key: string | number; label: string; left?: string | number; right?: string | number };

/** Places nodes in in-order columns and depth rows, and returns the graph. */
function layout(id: string, label: string, shapes: Shape[], rootKey: string | number | undefined): GraphVisual {
  const byKey = new Map(shapes.map((s) => [s.key, s]));
  const pos = new Map<string | number, { x: number; y: number }>();
  let col = 0;
  // In-order walk with an explicit stack: left subtree, node, right subtree.
  const stack: { key: string | number; depth: number; seenLeft: boolean }[] = [];
  if (rootKey !== undefined && byKey.has(rootKey)) stack.push({ key: rootKey, depth: 0, seenLeft: false });
  while (stack.length) {
    const top = stack[stack.length - 1];
    const s = byKey.get(top.key)!;
    if (!top.seenLeft) {
      top.seenLeft = true;
      if (s.left !== undefined && byKey.has(s.left) && !pos.has(s.left)) stack.push({ key: s.left, depth: top.depth + 1, seenLeft: false });
      continue;
    }
    stack.pop();
    pos.set(top.key, { x: col++, y: top.depth });
    if (s.right !== undefined && byKey.has(s.right) && !pos.has(s.right)) stack.push({ key: s.right, depth: top.depth + 1, seenLeft: false });
  }
  const placed = shapes.filter((s) => pos.has(s.key));
  const edges: [Value, Value][] = [];
  for (const s of placed) {
    if (s.left !== undefined && pos.has(s.left)) edges.push([s.key, s.left]);
    // Mid-swap (Invert Binary Tree), left and right can be the same node: draw that edge once.
    if (s.right !== undefined && s.right !== s.left && pos.has(s.right)) edges.push([s.key, s.right]);
  }
  const g = graph(id, label, placed.map((s) => s.key), edges).g;
  g.nodes.forEach((nd, i) => {
    nd.label = placed[i].label;
    Object.assign(nd, pos.get(placed[i].key));
  });
  return g;
}

const show = (v: Value) => (typeof v === 'string' ? v : String(v));

/**
 * Draws the tree under `root`. Each node keeps its id (from objectId) in every step, so it slides
 * to its new place when the tree changes (Invert Binary Tree).
 */
export function drawTree(id: string, label: string, root: Value | undefined): DrawnTree {
  const nodes: Record<string, Value>[] = [];
  const key = new Map<object, string | number>();
  const queue: Value[] = isTreeNode(root ?? null) ? [root!] : [];
  while (queue.length) {
    const n = queue.shift() as Record<string, Value>;
    if (key.has(n)) continue;
    key.set(n, objectId(n) ?? `${id}-${nodes.length}`);
    nodes.push(n);
    for (const c of [n.left, n.right]) if (isTreeNode(c)) queue.push(c);
  }
  const keyOf = (n: Value | undefined) => (n !== null && typeof n === 'object' ? key.get(n as object) : undefined);
  const shapes: Shape[] = nodes.map((n) => ({ key: key.get(n)!, label: show(n.val), left: keyOf(n.left), right: keyOf(n.right) }));
  const g = layout(id, label, shapes, nodes[0] ? key.get(nodes[0]) : undefined);
  const parent = new Map<string | number, string | number>();
  for (const s of shapes) for (const c of [s.left, s.right]) if (c !== undefined) parent.set(c, s.key);
  const find = (n: Value | undefined) => {
    const k = keyOf(n);
    return k === undefined ? undefined : g.nodes.find((nd) => nd.id === k);
  };
  const drawn: DrawnTree = {
    g,
    nodes,
    paint: (n, state) => {
      const nd = find(n);
      if (nd) nd.state = state;
      return drawn;
    },
    point: (name, n, color) => {
      const nd = find(n);
      if (nd) (g.pointers ??= []).push({ name, node: nd.id, color });
      return drawn;
    },
    note: (n, text) => {
      const nd = find(n);
      if (nd) nd.note = text;
      return drawn;
    },
    paintEdge: (n, state) => {
      const k = keyOf(n);
      const p = k === undefined ? undefined : parent.get(k);
      for (const e of g.edges) if (e.from === p && e.to === k) e.state = state;
      return drawn;
    },
  };
  return drawn;
}

/** An array heap drawn as a tree: index i has children 2i + 1 and 2i + 2. Node ids are the indexes. */
export function heapTree(id: string, label: string, heap: Value[]): GraphVisual {
  const shapes: Shape[] = heap.map((v, i) => ({
    key: i,
    label: show(v),
    left: 2 * i + 1 < heap.length ? 2 * i + 1 : undefined,
    right: 2 * i + 2 < heap.length ? 2 * i + 2 : undefined,
  }));
  return layout(id, label, shapes, heap.length ? 0 : undefined);
}

/** Colors a node of a heap tree by its index. */
export function paintHeap(g: GraphVisual, index: number | undefined, state: CellState) {
  const nd = g.nodes.find((x) => x.id === index);
  if (nd) nd.state = state;
}

/**
 * A queue or stack of tree nodes, drawn as their values. Items may also be [node, extra] pairs
 * (like [node, depth]); then the extra value is written under the cell.
 */
export function nodeArray(id: string, items: Value[] | undefined, label: string) {
  if (!items) return undefined;
  const pairs = items.map((x) => (Array.isArray(x) ? x : [x]));
  const nodes = pairs.map((p) => p[0] as Record<string, Value> | null);
  // Not the variable's name: the checker would compare node objects with these values.
  const a: ArrayVisual = {
    id: `${id}-nodes`,
    label,
    values: nodes.map((n) => (n === null ? null : n.val)),
    ids: nodes.map((n, i) => (n && objectId(n) !== undefined ? `${objectId(n)}#${i}` : `${id}-${i}`)),
  };
  if (pairs.some((p) => p.length > 1)) a.indexLabels = pairs.map((p) => p.slice(1).map((x) => (isTreeNode(x) ? `#${(x as Record<string, Value>).val}` : String(x))).join(', '));
  return a;
}

/**
 * A trie node as the solutions write it: { children: Map(char → node), end: true when a word ends here }.
 * drawTrie draws it with each node under its parent, labelled with its letter (the root is "·").
 * Word ends are green. Nodes keep their ids (objectId), so the drawing grows without jumping.
 */
export function drawTrie(id: string, label: string, root: Value | undefined): DrawnTree {
  const nodes: Record<string, Value>[] = [];
  const key = new Map<object, string | number>();
  const letter = new Map<object, string>();
  const kids = new Map<object, Record<string, Value>[]>();
  const childrenOf = (n: Record<string, Value>): [string, Record<string, Value>][] => {
    const c = n.children;
    const entries = c instanceof Map ? [...c] : c && typeof c === 'object' ? Object.entries(c as Record<string, Value>) : [];
    return (entries as [string, Record<string, Value>][]).filter(([, x]) => x && typeof x === 'object').sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  };
  if (root && typeof root === 'object') {
    const queue: Record<string, Value>[] = [root as Record<string, Value>];
    letter.set(root as object, '·');
    while (queue.length) {
      const n = queue.shift()!;
      if (key.has(n)) continue;
      key.set(n, objectId(n) ?? `${id}-${nodes.length}`);
      nodes.push(n);
      const list: Record<string, Value>[] = [];
      for (const [ch, c] of childrenOf(n)) {
        if (key.has(c)) continue;
        letter.set(c, ch);
        list.push(c);
        queue.push(c);
      }
      kids.set(n, list);
    }
  }
  // Leaves take the next column in depth-first order; a parent sits above the middle of its children.
  const pos = new Map<object, { x: number; y: number }>();
  let col = 0;
  const stack: { n: Record<string, Value>; depth: number; open: boolean }[] = nodes.length ? [{ n: nodes[0], depth: 0, open: false }] : [];
  while (stack.length) {
    const top = stack[stack.length - 1];
    const list = kids.get(top.n) ?? [];
    if (!top.open && list.length) {
      top.open = true;
      for (let i = list.length - 1; i >= 0; i--) stack.push({ n: list[i], depth: top.depth + 1, open: false });
      continue;
    }
    stack.pop();
    const x = list.length ? (pos.get(list[0])!.x + pos.get(list[list.length - 1])!.x) / 2 : col++;
    pos.set(top.n, { x, y: top.depth });
  }
  const edges: [Value, Value][] = [];
  for (const n of nodes) for (const c of kids.get(n) ?? []) edges.push([key.get(n)!, key.get(c)!]);
  const g = graph(id, label, nodes.map((n) => key.get(n)!), edges).g;
  g.nodes.forEach((nd, i) => {
    nd.label = letter.get(nodes[i]) ?? '?';
    Object.assign(nd, pos.get(nodes[i]));
    if (nodes[i].end === true || typeof nodes[i].word === 'string') nd.state = 'match';
  });
  const parent = new Map<string | number, string | number>();
  for (const [a, b] of edges) parent.set(b as string | number, a as string | number);
  const keyOf = (n: Value | undefined) => (n !== null && typeof n === 'object' ? key.get(n as object) : undefined);
  const find = (n: Value | undefined) => {
    const k = keyOf(n);
    return k === undefined ? undefined : g.nodes.find((nd) => nd.id === k);
  };
  const drawn: DrawnTree = {
    g,
    nodes,
    paint: (n, state) => {
      const nd = find(n);
      if (nd) nd.state = state;
      return drawn;
    },
    point: (name, n, color) => {
      const nd = find(n);
      if (nd) (g.pointers ??= []).push({ name, node: nd.id, color });
      return drawn;
    },
    note: (n, text) => {
      const nd = find(n);
      if (nd) nd.note = text;
      return drawn;
    },
    paintEdge: (n, state) => {
      const k = keyOf(n);
      const p = k === undefined ? undefined : parent.get(k);
      for (const e of g.edges) if (e.from === p && e.to === k) e.state = state;
      return drawn;
    },
  };
  return drawn;
}
