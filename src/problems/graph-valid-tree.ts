import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, visual } from './draw';
import { drawUnionFind, nodeIds } from './graphs';

/*
 * Graph Valid Tree (NeetCode 150 · Graphs)
 * The edges form a tree exactly when the graph is connected and has no cycle.
 * (Then it also has exactly n - 1 edges.)
 *
 * Two solutions:
 * - BFS:        search from node 0, remembering each node's parent; meeting a seen node (not the parent) is a cycle
 * - Union-find: n - 1 edges, and no edge joins two nodes that are already connected
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [5, [[0, 1], [0, 2], [0, 3], [1, 4]]], expected: true },
  { name: 'Example 2', args: [5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]], expected: false },
  { name: 'Cycle plus a lone node', args: [5, [[0, 1], [1, 2], [2, 0], [3, 4]]], expected: false },
];

// ════════════════════════════ Solution 1: BFS ════════════════════════════
const bfs: SolutionSource = {
  name: 'BFS',
  approach:
    'Build the adjacency lists. Search from node 0 with a queue, and store each node\'s parent (the node it was reached from). ' +
    'Skip the edge back to the parent. Any other neighbor that was already reached closes a cycle: not a tree. ' +
    'At the end, the graph is a tree only if the search reached all n nodes.',
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },
  functionName: 'validTree',
  code: `function validTree(n, edges) {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) {
        adj[a].push(b);
        adj[b].push(a);
    }
    const parent = new Map([[0, -1]]);
    const queue = [0];
    while (queue.length > 0) {
        const node = queue.shift();
        for (const nb of adj[node]) {
            if (nb === parent.get(node)) {
                continue;
            }
            if (parent.has(nb)) {
                return false;
            }
            parent.set(nb, node);
            queue.push(nb);
        }
    }
    return parent.size === n;
}`,
  python: {
    functionName: 'valid_tree',
    approach:
      'Build the adjacency lists. Search from node 0 with a queue, and store each node\'s parent (the node it was reached from). ' +
      'Skip the edge back to the parent. Any other neighbor that was already reached closes a cycle: not a tree. ' +
      'At the end, the graph is a tree only if the search reached all n nodes. ' +
      'The dict parent has two jobs: it gives the parent, and its keys are the nodes already reached. The queue is a deque, so popleft() is O(1).',
    code: `from collections import deque


def valid_tree(n: int, edges: list[list[int]]) -> bool:
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    parent = {0: -1}
    queue = deque([0])
    while queue:
        node = queue.popleft()
        for nb in adj[node]:
            if nb == parent[node]:
                continue
            if nb in parent:
                return False
            parent[nb] = node
            queue.append(nb)
    return len(parent) == n`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 15, 16, 18, 19, 22],
    watch: ['node', 'nb', 'parent'],
    iterationColumns: ['a', 'node', 'queue'],
  },
  watch: ['node', 'nb', 'parent'],
  iterationColumns: ['a', 'node', 'queue'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const g = graph('tree', 'graph (green: reached; arrows: parent → child)', nodeIds(v.n as number), (v.edges as [Value, Value][]));
    const parent = v.parent as Map<number, number> | undefined;
    const queue = v.queue as number[] | undefined;
    if (parent) {
      for (const [child, p] of parent) {
        g.paint(child, queue?.includes(child) ? 'compare' : 'match');
        if (p >= 0) g.paintEdge(p, child, 'match');
      }
    }
    g.point('node', v.node, 'blue');
    g.point('nb', v.nb, 'orange');
    let message: Visual['message'];
    if (ctx.line === 15 && ctx.kind === 'test') {
      if (ctx.cond) {
        g.paintEdge(v.node, v.nb, 'mismatch');
        message = { text: `${v.nb} was already reached another way: a cycle`, tone: 'danger' };
      } else g.paintEdge(v.node, v.nb, 'active');
    }
    if (ctx.line === 12 && ctx.kind === 'test' && ctx.cond) message = { text: `${v.nb} is the parent of ${v.node}: skip it`, tone: 'info' };
    if (ctx.line === 22) {
      const all = parent!.size === v.n;
      message = all ? { text: 'No cycle, and every node was reached', tone: 'success' } : { text: `Only ${parent!.size} of ${v.n} nodes were reached: not connected`, tone: 'danger' };
    }
    return visual(ctx, [g.g, queue ? array('queue-values', queue, 'queue') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Union-find ════════════════════════════
const unionFind: SolutionSource = {
  name: 'Union-find',
  approach:
    'A tree on n nodes has exactly n - 1 edges, so check that first. Then add the edges one by one. parent links each node toward a root; ' +
    'two nodes are connected when they have the same root. If an edge joins two nodes that already share a root, it closes a cycle. ' +
    'With n - 1 edges and no cycle, the graph is connected, so it is a tree.',
  complexity: { time: 'O(E · V) here (O(E · α(V)) with path compression and union by rank)', space: 'O(V)' },
  functionName: 'validTree',
  code: `function validTree(n, edges) {
    if (edges.length !== n - 1) {
        return false;
    }
    const parent = Array.from({ length: n }, (_, i) => i);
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
            return false;
        }
        parent[rootA] = rootB;
    }
    return true;
}`,
  python: {
    functionName: 'valid_tree',
    code: `def valid_tree(n: int, edges: list[list[int]]) -> bool:
    if len(edges) != n - 1:
        return False
    parent = list(range(n))
    for a, b in edges:
        root_a = a
        while parent[root_a] != root_a:
            root_a = parent[root_a]
        root_b = b
        while parent[root_b] != root_b:
            root_b = parent[root_b]
        if root_a == root_b:
            return False
        parent[root_a] = root_b
    return True`,
    lines: [1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 18, 20],
    vars: { root_a: 'rootA', root_b: 'rootB' },
    watch: ['root_a', 'root_b', 'parent'],
    iterationColumns: ['a', 'b', 'parent'],
  },
  watch: ['rootA', 'rootB', 'parent'],
  iterationColumns: ['a', 'b', 'parent'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const same = ctx.line === 15 && ctx.kind === 'test' && !!ctx.cond;
    let message: Visual['message'];
    if (ctx.line === 2 && ctx.kind === 'test' && ctx.cond) message = { text: `${(v.edges as Value[]).length} edges, but a tree on ${v.n} nodes has ${(v.n as number) - 1}`, tone: 'danger' };
    if (same) message = { text: `${v.a} and ${v.b} already share root ${v.rootA}: this edge closes a cycle`, tone: 'danger' };
    if (ctx.line === 18) message = { text: `Join the trees: root ${v.rootA} now points to root ${v.rootB}`, tone: 'info' };
    return visual(ctx, drawUnionFind(ctx, nodeIds(v.n as number), same), message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const graphValidTree = defineProblem({
  id: 'graph-valid-tree',
  title: 'Graph Valid Tree',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/valid-tree',
  description:
    'Given n nodes labeled 0 to n - 1 and a list of undirected edges, check whether these edges make up a valid tree. ' +
    'There are no duplicate edges and no self-loops.',
  solutions: [bfs, unionFind],
});
