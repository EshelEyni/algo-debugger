import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, visual } from './draw';
import { drawUnionFind } from './graphs';

/*
 * Redundant Connection (NeetCode 150 · Graphs)
 * The graph was a tree on nodes 1..n, plus one extra edge, which makes exactly one cycle.
 * Add the edges in order: the first edge whose ends are already connected closes the cycle,
 * and it is the last edge of the cycle in the input, which is the answer.
 *
 * Two solutions:
 * - Search before adding: before adding an edge, BFS over the edges so far to see if its ends are already connected (O(E²))
 * - Union-find:           same idea, but "already connected" is a root lookup (about O(E))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 2], [1, 3], [3, 4], [2, 4]]], expected: [2, 4] },
  { name: 'Example 2', args: [[[1, 2], [1, 3], [1, 4], [3, 4], [4, 5]]], expected: [3, 4] },
];

/** Nodes 1..n (n = the number of edges). */
const nodesOf = (edges: Value[]) => Array.from({ length: edges.length }, (_, i) => i + 1);

// ════════════════════════════ Solution 1: Search before adding ════════════════════════════
const searchFirst: SolutionSource = {
  name: 'Search before adding',
  approach:
    'Add the edges one at a time to adjacency lists. Before adding [a, b], BFS from a over the edges added so far. ' +
    'If the search reaches b, then a and b are already connected, and this edge closes the cycle: return it. ' +
    'Each search can cover the whole graph, so this is O(E²).',
  complexity: { time: 'O(E²)', space: 'O(E)' },
  functionName: 'findRedundantConnection',
  code: `function findRedundantConnection(edges) {
    const adj = new Map();
    for (const [a, b] of edges) {
        const seen = new Set([a]);
        const queue = [a];
        while (queue.length > 0) {
            const node = queue.shift();
            if (node === b) {
                return [a, b];
            }
            for (const nb of adj.get(node) ?? []) {
                if (!seen.has(nb)) {
                    seen.add(nb);
                    queue.push(nb);
                }
            }
        }
        if (!adj.has(a)) {
            adj.set(a, []);
        }
        if (!adj.has(b)) {
            adj.set(b, []);
        }
        adj.get(a).push(b);
        adj.get(b).push(a);
    }
    return [];
}`,
  python: {
    functionName: 'find_redundant_connection',
    approach:
      'Add the edges one at a time to adjacency lists. Before adding [a, b], BFS from a over the edges added so far. ' +
      'If the search reaches b, then a and b are already connected, and this edge closes the cycle: return it. ' +
      'Each search can cover the whole graph, so this is O(E²). ' +
      'defaultdict(list) makes an empty list the first time a node is used, so there is no need to check for it.',
    code: `from collections import defaultdict, deque


def find_redundant_connection(edges: list[list[int]]) -> list[int]:
    adj = defaultdict(list)
    for a, b in edges:
        seen = {a}
        queue = deque([a])
        while queue:
            node = queue.popleft()
            if node == b:
                return [a, b]
            for nb in adj[node]:
                if nb not in seen:
                    seen.add(nb)
                    queue.append(nb)
        adj[a].append(b)
        adj[b].append(a)
    return []`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 18, 25, 27],
    watch: ['node', 'queue', 'seen'],
    iterationColumns: ['a', 'b', 'seen'],
  },
  watch: ['node', 'queue', 'seen'],
  iterationColumns: ['a', 'b', 'seen'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const edges = v.edges as [number, number][];
    const k = v.a === undefined ? -1 : edges.findIndex(([x, y]) => x === v.a && y === v.b);
    // Only the edges added so far exist in the graph the search walks on.
    const added = edges.slice(0, Math.max(k, 0));
    const g = graph('added-graph', 'edges added so far (the next edge is dashed)', nodesOf(edges), [...added, ...(k >= 0 ? [edges[k]] : [])] as [Value, Value][]);
    if (k >= 0) g.paintEdge(v.a, v.b, 'mismatch');
    const seen = v.seen as Set<number> | undefined;
    const queue = v.queue as number[] | undefined;
    seen?.forEach((x) => g.paint(x, queue?.includes(x) ? 'compare' : 'done'));
    g.point('a', v.a, 'blue');
    g.point('b', v.b, 'orange');
    g.point('node', v.node, 'purple');
    let message: Visual['message'];
    if (ctx.line === 8 && ctx.kind === 'test') {
      if (ctx.cond) {
        g.paint(v.b, 'match');
        message = { text: `The search reached ${v.b}: [${v.a}, ${v.b}] closes a cycle`, tone: 'danger' };
      }
    }
    if (ctx.line === 18) message = { text: `${v.b} is not reachable from ${v.a} yet: add the edge`, tone: 'info' };
    return visual(ctx, [g.g, queue ? array('queue-values', queue, 'queue') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Union-find ════════════════════════════
const unionFind: SolutionSource = {
  name: 'Union-find',
  approach:
    'parent links each node toward a root; nodes with the same root are connected. For each edge, find both roots. ' +
    'If they are the same, the ends are already connected, so this edge closes the cycle: return it. ' +
    'Otherwise link one root to the other.',
  complexity: { time: 'O(E · V) here (about O(E) with path compression and union by rank)', space: 'O(V)' },
  functionName: 'findRedundantConnection',
  code: `function findRedundantConnection(edges) {
    const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
    for (const [a, b] of edges) {
        let rootA = a;
        while (parent[rootA] !== rootA) {
            rootA = parent[rootA];
        }
        let rootB = b;
        while (parent[rootB] !== rootB) {
            rootB = parent[rootB];
        }
        if (rootA === rootB) {
            return [a, b];
        }
        parent[rootA] = rootB;
    }
    return [];
}`,
  python: {
    functionName: 'find_redundant_connection',
    code: `def find_redundant_connection(edges: list[list[int]]) -> list[int]:
    parent = list(range(len(edges) + 1))
    for a, b in edges:
        root_a = a
        while parent[root_a] != root_a:
            root_a = parent[root_a]
        root_b = b
        while parent[root_b] != root_b:
            root_b = parent[root_b]
        if root_a == root_b:
            return [a, b]
        parent[root_a] = root_b
    return []`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 15, 17],
    vars: { root_a: 'rootA', root_b: 'rootB' },
    watch: ['root_a', 'root_b', 'parent'],
    iterationColumns: ['a', 'b', 'parent'],
  },
  watch: ['rootA', 'rootB', 'parent'],
  iterationColumns: ['a', 'b', 'parent'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const same = ctx.line === 12 && ctx.kind === 'test' && !!ctx.cond;
    let message: Visual['message'];
    if (same) message = { text: `${v.a} and ${v.b} already share root ${v.rootA}: [${v.a}, ${v.b}] is redundant`, tone: 'danger' };
    if (ctx.line === 15) message = { text: `Join the trees: root ${v.rootA} now points to root ${v.rootB}`, tone: 'info' };
    // parent[0] is unused: the nodes are 1..n.
    return visual(ctx, drawUnionFind(ctx, nodesOf(v.edges as Value[]), same), message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const redundantConnection = defineProblem({
  id: 'redundant-connection',
  title: 'Redundant Connection',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/redundant-connection',
  description:
    'You are given a connected undirected graph with nodes 1 to n, which was a tree before one extra edge was added. ' +
    'Return an edge that can be removed so the graph becomes a tree again. If there are several, return the one that appears last in edges.',
  solutions: [searchFirst, unionFind],
});
