import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, lift, mark, pointer, visual } from './draw';

/*
 * Min Cost to Connect All Points (NeetCode 150 · Advanced Graphs)
 * Connecting two points costs their Manhattan distance |x1 - x2| + |y1 - y2|. The cheapest way to connect all points
 * is a minimum spanning tree (MST) of the complete graph.
 *
 * Two solutions:
 * - Kruskal: sort all edges by cost; take each edge that joins two separate groups (union-find) (O(n³) here)
 * - Prim:    grow one tree; each round adds the outside point that is cheapest to attach (O(n²), no edge list)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[0, 0], [2, 2], [3, 3], [2, 4], [4, 2]]], expected: 10 },
  { name: 'Example 2', args: [[[3, 12], [-2, 5], [-4, 1]]], expected: 18 },
];

const dist = (p: number[], q: number[]) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);

/** The points at their real positions (scaled), with the given edges and their costs. */
function plane(ctx: StepContext, edges: [number, number][]) {
  const points = ctx.vars.points as number[][];
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
  const scale = 6 / span;
  const g = graph('plane', 'points (label: index; edge: cost)', points.map((_, i) => i), edges);
  g.g.nodes.forEach((nd, i) => {
    nd.x = (points[i][0] - Math.min(...xs)) * scale;
    // y grows upward on a plane, downward on screen. Rows are taller than columns, so shrink y to keep the shape.
    nd.y = ((Math.max(...ys) - points[i][1]) * scale * 56) / 92;
    nd.note = `(${points[i][0]},${points[i][1]})`;
  });
  for (const [a, b] of edges) g.label(a, b, String(dist(points[a], points[b])));
  return g;
}

// ════════════════════════════ Solution 1: Kruskal ════════════════════════════
const kruskal: SolutionSource = {
  name: 'Kruskal',
  approach:
    'List every pair of points with its cost and sort by cost. Go through the edges from cheapest: if the two ends are in different groups ' +
    '(different union-find roots), the edge is in the MST: join the groups and add the cost. Skip an edge whose ends are already connected. ' +
    'Stop after n - 1 edges.',
  complexity: { time: 'O(n³) here (O(n² log n) with path compression and union by rank)', space: 'O(n²) for the edges' },
  functionName: 'minCostConnectPoints',
  code: `function minCostConnectPoints(points) {
    const n = points.length;
    const edges = [];
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const cost = Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]);
            edges.push([cost, i, j]);
        }
    }
    edges.sort((x, y) => x[0] - y[0]);
    const parent = Array.from({ length: n }, (_, i) => i);
    const chosen = [];
    let total = 0;
    for (const [cost, a, b] of edges) {
        let rootA = a;
        while (parent[rootA] !== rootA) {
            rootA = parent[rootA];
        }
        let rootB = b;
        while (parent[rootB] !== rootB) {
            rootB = parent[rootB];
        }
        if (rootA === rootB) {
            continue;
        }
        parent[rootA] = rootB;
        chosen.push([a, b]);
        total += cost;
        if (chosen.length === n - 1) {
            break;
        }
    }
    return total;
}`,
  python: {
    functionName: 'min_cost_connect_points',
    approach:
      'List every pair of points with its cost and sort by cost. Go through the edges from cheapest: if the two ends are in different groups ' +
      '(different union-find roots), the edge is in the MST: join the groups and add the cost. Skip an edge whose ends are already connected. ' +
      'Stop after n - 1 edges. An edge is a tuple with the cost first, so sort() needs no key.',
    code: `def min_cost_connect_points(points: list[list[int]]) -> int:
    n = len(points)
    edges = []
    for i in range(n):
        for j in range(i + 1, n):
            cost = distance(points[i], points[j])
            edges.append((cost, i, j))
    edges.sort()
    parent = list(range(n))
    chosen = []
    total = 0
    for cost, a, b in edges:
        root_a = a
        while parent[root_a] != root_a:
            root_a = parent[root_a]
        root_b = b
        while parent[root_b] != root_b:
            root_b = parent[root_b]
        if root_a == root_b:
            continue
        parent[root_a] = root_b
        chosen.append((a, b))
        total += cost
        if len(chosen) == n - 1:
            break
    return total


def distance(p: list[int], q: list[int]) -> int:
    return abs(p[0] - q[0]) + abs(p[1] - q[1])`,
    lines: [1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 23, 24, 26, 27, 28, 29, 30, 33, 0, 0, 0, 0],
    vars: { root_a: 'rootA', root_b: 'rootB' },
    watch: ['cost', 'a', 'b', 'total'],
    iterationColumns: ['i', 'cost', 'total'],
  },
  watch: ['cost', 'a', 'b', 'total'],
  iterationColumns: ['i', 'cost', 'total'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const chosen = (v.chosen as [number, number][] | undefined) ?? [];
    const current = v.a !== undefined && !chosen.some(([x, y]) => x === v.a && y === v.b) ? [[v.a, v.b] as [number, number]] : [];
    const g = plane(ctx, [...chosen, ...current]);
    for (const [x, y] of chosen) g.paintEdge(x, y, 'match');
    let message: Visual['message'];
    if (current.length) {
      const same = ctx.line === 23 && ctx.kind === 'test' && ctx.cond;
      g.paintEdge(v.a, v.b, same ? 'mismatch' : 'active');
      g.point('a', v.a, 'blue').point('b', v.b, 'orange');
      if (ctx.line === 23 && ctx.kind === 'test') {
        message = ctx.cond ? { text: `${v.a} and ${v.b} are already connected: skip`, tone: 'warning' } : { text: `${v.a} and ${v.b} are in different groups: take the edge (cost ${v.cost})`, tone: 'success' };
      }
    }
    const edges = v.edges as number[][] | undefined;
    let e: ReturnType<typeof array> | undefined;
    if (edges && ctx.line >= 11) {
      e = { ...array('edge-list', edges.map((x) => `${x[1]}-${x[2]}`), 'edges sorted by cost (cost below)'), indexLabels: edges.map((x) => String(x[0])), compact: true };
      const k = ctx.loop?.line === 14 ? ctx.loop.index : undefined;
      if (k !== undefined) {
        pointer(e, 'edge', k, 'blue');
        lift(e, k);
      }
      mark(e, edges.map((x, idx) => [idx, chosen.some(([p, q]) => p === x[1] && q === x[2]) ? 'match' : 'dim'] as [number, 'match' | 'dim']).filter(([idx, st]) => st === 'match' || (k !== undefined && idx < k)));
    }
    return visual(ctx, [g.g, e], message);
  },
};

// ════════════════════════════ Solution 2: Prim ════════════════════════════
const prim: SolutionSource = {
  name: 'Prim',
  approach:
    'Grow one tree from point 0. best[i] is the cheapest known cost to attach point i to the tree, and link[i] the tree point that gives it. ' +
    'Each round, pick the outside point with the smallest best, add it to the tree and pay best. Then the new point may offer cheaper ' +
    'attachments: update best and link for every outside point. Each round scans all points, so this is O(n²), with no edge list.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'minCostConnectPoints',
  code: `function minCostConnectPoints(points) {
    const n = points.length;
    const best = new Array(n).fill(Infinity);
    const link = new Array(n).fill(-1);
    const inTree = new Array(n).fill(false);
    best[0] = 0;
    let total = 0;
    for (let round = 0; round < n; round++) {
        let u = -1;
        for (let i = 0; i < n; i++) {
            if (!inTree[i] && (u === -1 || best[i] < best[u])) {
                u = i;
            }
        }
        inTree[u] = true;
        total += best[u];
        for (let i = 0; i < n; i++) {
            if (inTree[i]) {
                continue;
            }
            const cost = Math.abs(points[u][0] - points[i][0]) + Math.abs(points[u][1] - points[i][1]);
            if (cost < best[i]) {
                best[i] = cost;
                link[i] = u;
            }
        }
    }
    return total;
}`,
  python: {
    functionName: 'min_cost_connect_points',
    code: `def min_cost_connect_points(points: list[list[int]]) -> int:
    n = len(points)
    best = [float("inf")] * n
    link = [-1] * n
    in_tree = [False] * n
    best[0] = 0
    total = 0
    for _ in range(n):
        u = -1
        for i in range(n):
            if not in_tree[i] and (u == -1 or best[i] < best[u]):
                u = i
        in_tree[u] = True
        total += best[u]
        for i in range(n):
            if in_tree[i]:
                continue
            cost = distance(points[u], points[i])
            if cost < best[i]:
                best[i] = cost
                link[i] = u
    return total


def distance(p: list[int], q: list[int]) -> int:
    return abs(p[0] - q[0]) + abs(p[1] - q[1])`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 21, 22, 23, 24, 28, 0, 0, 0, 0],
    vars: { in_tree: 'inTree' },
    watch: ['u', 'i', 'best', 'total'],
    iterationColumns: ['u', 'best', 'total'],
  },
  watch: ['u', 'i', 'best', 'total'],
  iterationColumns: ['round', 'u', 'total'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = (v.points as Value[]).length;
    const inTree = (v.inTree as boolean[] | undefined) ?? [];
    const link = (v.link as number[] | undefined) ?? [];
    const best = (v.best as number[] | undefined) ?? [];
    const tree: [number, number][] = [];
    const offers: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      if (link[i] === undefined || link[i] < 0) continue;
      (inTree[i] ? tree : offers).push([link[i], i]);
    }
    const g = plane(ctx, [...tree, ...offers]);
    for (const [x, y] of tree) g.paintEdge(x, y, 'match');
    for (const [x, y] of offers) g.paintEdge(x, y, 'compare');
    inTree.forEach((t, i) => t && g.paint(i, 'match'));
    g.point('u', v.u !== -1 ? v.u : undefined, 'blue');
    g.point('i', v.i, 'orange');
    let message: Visual['message'];
    if (ctx.line === 15) message = { text: `Point ${v.u} is the cheapest to attach: ${best[v.u as number]}`, tone: 'success' };
    if (ctx.line === 23) message = { text: `Attaching ${v.i} through ${v.u} costs ${v.cost}, better than ${best[v.i as number] === Infinity ? '∞' : best[v.i as number]}`, tone: 'info' };
    const b = { ...array('best-values', best.map((x) => (x === Infinity ? '∞' : x)), 'best (yellow edges: the current best offers)'), compact: true };
    mark(b, inTree.map((t, i) => [i, t ? 'done' : 'compare'] as [number, 'done' | 'compare']));
    return visual(ctx, [g.g, b], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const minCostToConnectAllPoints = defineProblem({
  id: 'min-cost-to-connect-all-points',
  title: 'Min Cost to Connect All Points',
  difficulty: 'Medium',
  category: 'Advanced Graphs',
  url: 'https://neetcode.io/problems/min-cost-to-connect-points',
  description:
    'You are given an array of points [x, y]. Connecting two points costs their Manhattan distance |x1 - x2| + |y1 - y2|. ' +
    'Return the minimum cost to connect all points, so that there is exactly one simple path between any two points.',
  solutions: [kruskal, prim],
});
