import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, mark, visual } from './draw';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Network Delay Time (NeetCode 150 · Advanced Graphs)
 * A signal leaves node k and travels along directed edges with travel times. The answer is the time until the last node
 * hears it: the largest shortest-path distance from k, or -1 if some node is never reached.
 *
 * Two solutions:
 * - Bellman-Ford: relax every edge, round after round, until nothing improves (O(V · E))
 * - Dijkstra:     always settle the closest unsettled node next, with a min-heap (O(E log V))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 2, 1], [2, 3, 1], [1, 4, 4], [3, 4, 1]], 4, 1], expected: 3 },
  { name: 'Example 2', args: [[[1, 2, 1], [2, 3, 1]], 3, 2], expected: -1 },
];

const show = (d: Value) => (d === Infinity || d === undefined ? '∞' : String(d));

/** The network: weights on the edges, each node's distance below it, and the edge being used. */
function network(ctx: StepContext, dist: (node: number) => Value) {
  const v = ctx.vars;
  const n = v.n as number;
  const times = v.times as number[][];
  const nodes = Array.from({ length: n }, (_, i) => i + 1);
  const g = graph('network', 'network (travel time on each edge, distance from k below each node)', nodes, times.map(([a, b]) => [a, b] as [Value, Value]), true);
  for (const [a, b, w] of times) g.label(a, b, String(w));
  for (const x of nodes) g.note(x, show(dist(x)));
  g.point('k', v.k, 'green');
  return g;
}

// ════════════════════════════ Solution 1: Bellman-Ford ════════════════════════════
const bellmanFord: SolutionSource = {
  name: 'Bellman-Ford',
  approach:
    'dist[x] is the best known time to reach x: 0 for k, ∞ for the rest. One round looks at every edge from → to: if going through from ' +
    'is faster (dist[from] + time < dist[to]), lower dist[to]. A shortest path has at most n - 1 edges, so n - 1 rounds are enough; ' +
    'stop early when a round changes nothing. The answer is the biggest distance.',
  complexity: { time: 'O(V · E)', space: 'O(V)' },
  functionName: 'networkDelayTime',
  code: `function networkDelayTime(times, n, k) {
    const dist = new Array(n + 1).fill(Infinity);
    dist[k] = 0;
    for (let round = 1; round < n; round++) {
        let changed = false;
        for (const [from, to, time] of times) {
            if (dist[from] + time < dist[to]) {
                dist[to] = dist[from] + time;
                changed = true;
            }
        }
        if (!changed) {
            break;
        }
    }
    let best = 0;
    for (let node = 1; node <= n; node++) {
        best = Math.max(best, dist[node]);
    }
    return best === Infinity ? -1 : best;
}`,
  python: {
    functionName: 'network_delay_time',
    approach:
      'dist[x] is the best known time to reach x: 0 for k, ∞ for the rest. One round looks at every edge u → v: if going through u ' +
      'is faster (dist[u] + time < dist[v]), lower dist[v]. A shortest path has at most n - 1 edges, so n - 1 rounds are enough; ' +
      'stop early when a round changes nothing. The answer is the biggest distance. float("inf") is the ∞: it is bigger than any number.',
    code: `def network_delay_time(times: list[list[int]], n: int, k: int) -> int:
    dist = [float("inf")] * (n + 1)
    dist[k] = 0
    for round_num in range(1, n):
        changed = False
        for u, v, time in times:
            if dist[u] + time < dist[v]:
                dist[v] = dist[u] + time
                changed = True
        if not changed:
            break
    best = max(dist[1:])
    return -1 if best == float("inf") else best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 16, 20],
    vars: { round_num: 'round', u: 'from', v: 'to' },
    watch: ['round_num', 'u', 'v', 'dist'],
    iterationColumns: ['round_num', 'changed', 'dist'],
  },
  watch: ['round', 'from', 'to', 'dist'],
  iterationColumns: ['round', 'changed', 'dist'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dist = v.dist as Value[] | undefined;
    const g = network(ctx, (x) => dist?.[x]);
    let message: Visual['message'];
    if (v.from !== undefined && ctx.line >= 7 && ctx.line <= 9) {
      g.paintEdge(v.from, v.to, 'active');
      g.paint(v.from, 'compare');
      if (ctx.line === 7 && ctx.kind === 'test') {
        const via = (dist![v.from as number] as number) + (v.time as number);
        message = ctx.cond
          ? { text: `Via ${v.from}: ${show(dist![v.from as number])} + ${v.time} = ${via} < ${show(dist![v.to as number])}: faster`, tone: 'success' }
          : { text: `Via ${v.from}: ${show(via)} is not faster than ${show(dist![v.to as number])}`, tone: 'info' };
      }
    }
    if (ctx.line === 13) message = { text: 'A round changed nothing: the distances are final', tone: 'info' };
    const d = dist ? { ...array('dist-values', dist.map(show), 'dist (index = node)'), compact: true } : undefined;
    if (d) mark(d, [[0, 'dim']]);
    return visual(ctx, [g.g, d], message);
  },
};

// ════════════════════════════ Solution 2: Dijkstra ════════════════════════════
const dijkstra: SolutionSource = {
  name: 'Dijkstra',
  approach:
    'A min-heap holds [time, node] pairs, starting with [0, k]. Pop the smallest. If the node already has a final time, skip it. ' +
    'Otherwise its time is final: no other path can be faster, because every other waiting path is already at least as long. ' +
    'Push each neighbor with the time through this node. The answer is the biggest final time, if every node got one.',
  complexity: { time: 'O(E log V)', space: 'O(V + E)' },
  functionName: 'networkDelayTime',
  code: `function networkDelayTime(times, n, k) {
    const adj = new Map();
    for (const [from, to, time] of times) {
        if (!adj.has(from)) {
            adj.set(from, []);
        }
        adj.get(from).push([to, time]);
    }
    const dist = new Map();
    const heap = [[0, k]];
    const before = (a, b) => a[0] < b[0];
    while (heap.length > 0) {
        const [d, node] = heapPop(heap, before);
        if (dist.has(node)) {
            continue;
        }
        dist.set(node, d);
        for (const [next, time] of adj.get(node) ?? []) {
            if (!dist.has(next)) {
                heapPush(heap, [d + time, next], before);
            }
        }
    }
    return dist.size === n ? Math.max(...dist.values()) : -1;
}${HEAP_CODE}`,
  python: {
    functionName: 'network_delay_time',
    approach:
      'A min-heap holds (time, node) tuples, starting with (0, k). Pop the smallest. If the node already has a final time, skip it. ' +
      'Otherwise its time is final: no other path can be faster, because every other waiting path is already at least as long. ' +
      'Push each neighbor with the time through this node. The answer is the biggest final time, if every node got one. ' +
      'heapq compares tuples item by item, so the time comes first. defaultdict(list) makes the empty neighbor lists.',
    code: `import heapq
from collections import defaultdict


def network_delay_time(times: list[list[int]], n: int, k: int) -> int:
    adj = defaultdict(list)
    for u, v, time in times:
        adj[u].append((v, time))
    dist = {}
    heap = [(0, k)]
    while heap:
        d, node = heapq.heappop(heap)
        if node in dist:
            continue
        dist[node] = d
        for nxt, time in adj[node]:
            if nxt not in dist:
                heapq.heappush(heap, (d + time, nxt))
    return max(dist.values()) if len(dist) == n else -1`,
    lines: [0, 0, 0, 0, 1, 2, 3, 7, 9, 10, 12, 13, 14, 15, 17, 18, 19, 20, 24],
    vars: { u: 'from', v: 'to', nxt: 'next' },
    watch: ['node', 'd', 'dist'],
    iterationColumns: ['node', 'd', 'len(heap)'],
  },
  watch: ['node', 'd', 'dist'],
  iterationColumns: ['node', 'd', 'heap.length'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dist = v.dist as Map<Value, Value> | undefined;
    const g = network(ctx, (x) => dist?.get(x));
    dist?.forEach((_, x) => g.paint(x, 'match'));
    g.point('node', v.node, 'blue');
    if (v.node !== undefined && v.next !== undefined) g.paintEdge(v.node, v.next, 'active');
    let message: Visual['message'];
    if (ctx.line === 14 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `${v.node} already has a final time: skip this older entry`, tone: 'warning' } : { text: `${v.node} is reached first at time ${v.d}: final`, tone: 'success' };
    }
    const show2 = (x: Value) => `${(x as number[])[1]} t${(x as number[])[0]}`;
    return visual(ctx, [g.g, ...drawHeap('heap', v.heap as Value[], 'min-heap of [time, node] (node, time)', show2)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const networkDelayTime = defineProblem({
  id: 'network-delay-time',
  title: 'Network Delay Time',
  difficulty: 'Medium',
  category: 'Advanced Graphs',
  url: 'https://neetcode.io/problems/network-delay-time',
  description:
    'You are given a network of n nodes, labeled 1 to n, and times[i] = [u, v, t]: a signal takes t time to go from u to v (one way). ' +
    'A signal is sent from node k. Return the minimum time for every node to receive it, or -1 if some node never does.',
  solutions: [bellmanFord, dijkstra],
});
