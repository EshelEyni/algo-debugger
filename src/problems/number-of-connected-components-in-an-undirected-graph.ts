import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, visual } from './draw';
import { drawUnionFind, nodeIds } from './graphs';

/*
 * Number of Connected Components in an Undirected Graph (NeetCode 150 · Graphs)
 * Two solutions:
 * - BFS from each node: every node not reached yet starts a new component; a BFS marks the whole component
 * - Union-find:         start with n components; every edge that joins two different trees makes one fewer
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
  { name: 'Example 2', args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: 1 },
  { name: 'A cycle and a lone node', args: [4, [[0, 1], [1, 2], [2, 0]]], expected: 2 },
];

// ════════════════════════════ Solution 1: BFS from each node ════════════════════════════
const bfs: SolutionSource = {
  name: 'BFS from each node',
  approach:
    'Build the adjacency lists. Go through the nodes. A node that is not seen yet starts a new component: count it, ' +
    'then BFS from it and mark every node it reaches as seen. Those nodes belong to the same component, so they never start another.',
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },
  functionName: 'countComponents',
  code: `function countComponents(n, edges) {
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) {
        adj[a].push(b);
        adj[b].push(a);
    }
    const seen = new Array(n).fill(false);
    let components = 0;
    for (let start = 0; start < n; start++) {
        if (seen[start]) {
            continue;
        }
        components++;
        seen[start] = true;
        const queue = [start];
        while (queue.length > 0) {
            const node = queue.shift();
            for (const nb of adj[node]) {
                if (!seen[nb]) {
                    seen[nb] = true;
                    queue.push(nb);
                }
            }
        }
    }
    return components;
}`,
  python: {
    functionName: 'count_components',
    approach:
      'Build the adjacency lists. Go through the nodes. A node that is not seen yet starts a new component: count it, ' +
      'then BFS from it and mark every node it reaches as seen. Those nodes belong to the same component, so they never start another. ' +
      'The queue is a deque, because popleft() is O(1). On a list, pop(0) is O(n).',
    code: `from collections import deque


def count_components(n: int, edges: list[list[int]]) -> int:
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    seen = [False] * n
    components = 0
    for start in range(n):
        if seen[start]:
            continue
        components += 1
        seen[start] = True
        queue = deque([start])
        while queue:
            node = queue.popleft()
            for nb in adj[node]:
                if not seen[nb]:
                    seen[nb] = True
                    queue.append(nb)
    return components`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 26],
    watch: ['components', 'queue', 'seen'],
    iterationColumns: ['start', 'components'],
  },
  watch: ['components', 'queue', 'seen'],
  iterationColumns: ['start', 'components'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const g = graph('graph', 'graph (faded: in a component already counted)', nodeIds(v.n as number), v.edges as [Value, Value][]);
    const seen = v.seen as boolean[] | undefined;
    const queue = v.queue as number[] | undefined;
    seen?.forEach((s, i) => s && g.paint(i, queue?.includes(i) ? 'compare' : 'done'));
    g.point('start', v.start, 'purple');
    g.point('node', v.node, 'blue');
    g.point('nb', v.nb, 'orange');
    if (v.node !== undefined && v.nb !== undefined) g.paintEdge(v.node, v.nb, 'active');
    let message: Visual['message'];
    if (ctx.line === 13) message = { text: `Node ${v.start} is not seen yet: component ${(v.components as number) + 1}`, tone: 'success' };
    return visual(ctx, [g.g, queue ? array('queue-values', queue, 'queue') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Union-find ════════════════════════════
const unionFind: SolutionSource = {
  name: 'Union-find',
  approach:
    'Start with every node in its own tree: n components. For each edge, find the root of each end by following parent links. ' +
    'Different roots: the edge joins two components into one, so link one root to the other and count one fewer. ' +
    'Same root: they are already in one component, and nothing changes.',
  complexity: { time: 'O(E · V) here (O(E · α(V)) with path compression and union by rank)', space: 'O(V)' },
  functionName: 'countComponents',
  code: `function countComponents(n, edges) {
    const parent = Array.from({ length: n }, (_, i) => i);
    let components = n;
    for (const [a, b] of edges) {
        let rootA = a;
        while (parent[rootA] !== rootA) {
            rootA = parent[rootA];
        }
        let rootB = b;
        while (parent[rootB] !== rootB) {
            rootB = parent[rootB];
        }
        if (rootA !== rootB) {
            parent[rootA] = rootB;
            components--;
        }
    }
    return components;
}`,
  python: {
    functionName: 'count_components',
    code: `def count_components(n: int, edges: list[list[int]]) -> int:
    parent = list(range(n))
    components = n
    for a, b in edges:
        root_a = a
        while parent[root_a] != root_a:
            root_a = parent[root_a]
        root_b = b
        while parent[root_b] != root_b:
            root_b = parent[root_b]
        if root_a != root_b:
            parent[root_a] = root_b
            components -= 1
    return components`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 18],
    vars: { root_a: 'rootA', root_b: 'rootB' },
    watch: ['root_a', 'root_b', 'components'],
    iterationColumns: ['a', 'b', 'components'],
  },
  watch: ['rootA', 'rootB', 'components'],
  iterationColumns: ['a', 'b', 'components'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const same = ctx.line === 13 && ctx.kind === 'test' && !ctx.cond;
    let message: Visual['message'];
    if (ctx.line === 13 && ctx.kind === 'test') {
      message = ctx.cond
        ? { text: `Roots ${v.rootA} and ${v.rootB} differ: join them, one component fewer`, tone: 'success' }
        : { text: `${v.a} and ${v.b} are already in one component`, tone: 'info' };
    }
    return visual(ctx, drawUnionFind(ctx, nodeIds(v.n as number), same), message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const numberOfConnectedComponentsInAnUndirectedGraph = defineProblem({
  id: 'number-of-connected-components-in-an-undirected-graph',
  title: 'Number of Connected Components in an Undirected Graph',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/count-connected-components',
  description:
    'There is an undirected graph with n nodes labeled 0 to n - 1, and a list of edges. Return the number of connected components.',
  solutions: [bfs, unionFind],
});
