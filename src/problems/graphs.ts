import type { ArrayVisual, GraphVisual, StepContext, Value } from '../types/trace';
import { graph, type DrawnGraph } from './draw';

/*
 * Helpers for graph problems.
 *
 *   adjGraph([[2], [1, 3], [2]])   NeetCode's adjacency list (node i + 1's neighbors) → node 1
 *   graphNodes(node)               every node reachable from node, sorted by val
 */

export type GNode = { val: number; neighbors: GNode[] };

/** NeetCode's Node for Clone Graph. The class name is "Node", so the debugger shows "Node {val: 1, neighbors: Array(2)}". */
const GraphNode = class Node {
  constructor(
    public val: number,
    public neighbors: GNode[] = [],
  ) {}
};

/** Builds the graph from an adjacency list and returns node 1 (null for an empty list). */
export function adjGraph(adj: number[][]): GNode | null {
  const nodes: GNode[] = adj.map((_, i) => new GraphNode(i + 1));
  adj.forEach((list, i) => (nodes[i].neighbors = list.map((v) => nodes[v - 1])));
  return nodes[0] ?? null;
}

/** Every node reachable from `start`, sorted by val. */
export function graphNodes(start: Value | undefined): Record<string, Value>[] {
  const out: Record<string, Value>[] = [];
  if (start === null || start === undefined || typeof start !== 'object') return out;
  const seen = new Set<object>([start as object]);
  const queue = [start as Record<string, Value>];
  while (queue.length) {
    const n = queue.shift()!;
    out.push(n);
    for (const nb of (n.neighbors as Record<string, Value>[]) ?? []) {
      if (!seen.has(nb)) {
        seen.add(nb);
        queue.push(nb);
      }
    }
  }
  return out.sort((a, b) => (a.val as number) - (b.val as number));
}

/** Each undirected edge of these nodes once, as [smaller val, bigger val]. */
export function undirectedEdges(nodes: Record<string, Value>[]): [number, number][] {
  const out: [number, number][] = [];
  for (const n of nodes) {
    for (const nb of n.neighbors as Record<string, Value>[]) {
      if ((n.val as number) < (nb.val as number)) out.push([n.val as number, nb.val as number]);
    }
  }
  return out;
}

/** NeetCode's Node class for Clone Graph. Solutions add it after their function. */
export const GRAPH_NODE = `

class Node {
    constructor(val = 0, neighbors = []) {
        this.val = val;
        this.neighbors = neighbors;
    }
}`;

/** 0, 1, …, n - 1. */
export const nodeIds = (n: number) => Array.from({ length: n }, (_, i) => i);

/**
 * Union-find drawing: one arrow from each node to its parent (roots have none, and are green).
 * Follow the arrows from a node to find its root. `nodes` are the node ids to draw.
 */
export function parentForest(parent: number[], nodes: number[], label = 'parent links (follow them to the root)'): DrawnGraph {
  const g = graph(
    'parent-forest',
    label,
    nodes,
    nodes.filter((i) => parent[i] !== i).map((i) => [i, parent[i]] as [Value, Value]),
    true,
  );
  for (const i of nodes) if (parent[i] === i) g.paint(i, 'match');
  return g;
}

/**
 * The usual union-find picture for `for (const [a, b] of edges)`: the graph of all edges (edges before
 * [a, b] faded, [a, b] highlighted), the parent forest with rootA and rootB, and the parent array.
 * `sameRoot` colors the current edge red when its two ends already share a root.
 */
export function drawUnionFind(ctx: StepContext, nodes: number[], sameRoot: boolean): (GraphVisual | ArrayVisual)[] {
  const v = ctx.vars;
  const edges = v.edges as [number, number][];
  const parent = v.parent as number[] | undefined;
  const k = v.a === undefined ? -1 : edges.findIndex(([x, y]) => x === v.a && y === v.b);
  const all = graph('edges-graph', 'edges', nodes, edges as [Value, Value][]);
  edges.forEach(([x, y], i) => {
    if (i < k) all.paintEdge(x, y, 'done');
    if (i === k) all.paintEdge(x, y, sameRoot ? 'mismatch' : 'active');
  });
  all.point('a', v.a, 'blue');
  all.point('b', v.b, 'orange');
  const out: (GraphVisual | ArrayVisual)[] = [all.g];
  if (parent) {
    const f = parentForest(parent, nodes);
    f.point('rootA', v.rootA, 'blue');
    f.point('rootB', v.rootB, 'orange');
    out.push(f.g);
    const arr: ArrayVisual = { id: 'parent-array', label: 'parent', values: parent };
    if (nodes[0] === 1) arr.cells = [{ index: 0, state: 'dim' }];
    out.push(arr);
  }
  return out;
}
