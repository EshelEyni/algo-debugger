import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { graph, visual } from './draw';
import { GRAPH_NODE, adjGraph, graphNodes, undirectedEdges } from './graphs';

/*
 * Clone Graph (NeetCode 150 · Graphs)
 * The input is node 1 of a connected undirected graph. Each node has a val and a neighbors list.
 * The graph has cycles (1 → 2 → 1), so a map from each original node to its copy stops the search
 * from copying a node twice.
 *
 * Two solutions:
 * - Copy nodes, then edges: one search makes every copy; a second pass fills in each copy's neighbors
 * - One BFS:                make a neighbor's copy the first time you see it, and link copies as you go
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [adjGraph([[2], [1, 3], [2]])], expected: adjGraph([[2], [1, 3], [2]]) },
  { name: 'Example 2', args: [adjGraph([[]])], expected: adjGraph([[]]) },
  { name: 'Example 3', args: [adjGraph([])], expected: adjGraph([]) },
  { name: 'Square', args: [adjGraph([[2, 4], [1, 3], [2, 4], [1, 3]])], expected: adjGraph([[2, 4], [1, 3], [2, 4], [1, 3]]) },
];

type N = Record<string, Value>;

/**
 * Two graphs: the original (copied nodes faded, nodes waiting in the stack or queue yellow) and the copy so far.
 * The copy's edges are drawn as arrows, because each copy gets its neighbors one at a time.
 */
function drawBoth(ctx: StepContext, pendingVar: string) {
  const v = ctx.vars;
  const nodes = graphNodes(v.node);
  const orig = graph('original', 'original graph', nodes.map((n) => n.val), undirectedEdges(nodes));
  const copies = (v.copies as Map<Value, Value> | undefined) ?? new Map();
  const pending = new Set((v[pendingVar] as N[] | undefined)?.map((n) => n.val) ?? []);
  for (const n of nodes) {
    if (pending.has(n.val)) orig.paint(n.val, 'compare');
    else if (copies.has(n)) orig.paint(n.val, 'done');
  }
  orig.point('curr', (v.curr as N | undefined)?.val, 'blue');
  orig.point('nb', (v.nb as N | undefined)?.val, 'orange');
  orig.point('old', (v.old as N | undefined)?.val, 'blue');
  if (v.curr && v.nb) orig.paintEdge((v.curr as N).val, (v.nb as N).val, 'active');

  const made = [...copies.values()] as N[];
  const edges: [Value, Value][] = made.flatMap((c) => (c.neighbors as N[]).map((nb) => [c.val, nb.val] as [Value, Value]));
  const copy = graph('copy', 'the copy so far (an arrow: a neighbor link set)', made.map((c) => c.val).sort((a, b) => (a as number) - (b as number)), edges, true);
  for (const c of made) copy.paint(c.val, 'match');
  return [orig.g, copy.g];
}

// ════════════════════════════ Solution 1: Copy nodes, then edges ════════════════════════════
const twoPasses: SolutionSource = {
  name: 'Copy nodes, then edges',
  approach:
    'Pass 1: walk the whole graph with a stack and make a copy of each node (value only). The map copies holds old node → copy. ' +
    'Pass 2: for each old node, push the copy of each neighbor into the copy\'s neighbors. The map finds any copy in O(1).',
  complexity: { time: 'O(V + E)', space: 'O(V + E) for the map and the stack' },
  functionName: 'cloneGraph',
  code:
    `function cloneGraph(node) {
    if (node === null) {
        return null;
    }
    const copies = new Map();
    const stack = [node];
    while (stack.length > 0) {
        const curr = stack.pop();
        if (copies.has(curr)) {
            continue;
        }
        copies.set(curr, new Node(curr.val));
        for (const nb of curr.neighbors) {
            stack.push(nb);
        }
    }
    for (const [old, copy] of copies) {
        for (const nb of old.neighbors) {
            copy.neighbors.push(copies.get(nb));
        }
    }
    return copies.get(node);
}` + GRAPH_NODE,
  python: {
    functionName: 'clone_graph',
    approach:
      'Pass 1: walk the whole graph with a stack and make a copy of each node (value only). The dict copies holds old node → copy. ' +
      'A class instance can be a dict key: two nodes are the same key only if they are the same object. ' +
      'Pass 2: for each old node, append the copy of each neighbor to the copy\'s neighbors. The dict finds any copy in O(1).',
    complexity: { time: 'O(V + E)', space: 'O(V + E) for the dict and the stack' },
    code: `class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []


def clone_graph(node: Node | None) -> Node | None:
    if node is None:
        return None
    copies = {}
    stack = [node]
    while stack:
        curr = stack.pop()
        if curr in copies:
            continue
        copies[curr] = Node(curr.val)
        stack.extend(curr.neighbors)
    for old, copy in copies.items():
        for nb in old.neighbors:
            copy.neighbors.append(copies[nb])
    return copies[node]`,
    lines: [0, 0, 0, 0, 0, 0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 14, 17, 18, 19, 22],
    watch: ['curr.val', 'len(copies)', 'stack'],
    iterationColumns: ['curr.val', 'len(copies)'],
  },
  watch: ['curr?.val', 'copies.size', 'stack'],
  iterationColumns: ['curr?.val', 'copies.size'],
  cases: CASES,
  visualize(ctx) {
    const [orig, copy] = drawBoth(ctx, 'stack');
    let message: Visual['message'];
    if (ctx.line === 12) message = { text: `Copy node ${(ctx.vars.curr as N).val}`, tone: 'info' };
    if (ctx.line === 9 && ctx.kind === 'test' && ctx.cond) message = { text: `Node ${(ctx.vars.curr as N).val} already has a copy: skip it`, tone: 'info' };
    if (ctx.line === 19) message = { text: `Link copy ${(ctx.vars.old as N).val} to copy ${(ctx.vars.nb as N).val}`, tone: 'info' };
    return visual(ctx, [orig, copy], message);
  },
};

// ════════════════════════════ Solution 2: One BFS ════════════════════════════
const oneBfs: SolutionSource = {
  name: 'One BFS',
  approach:
    'Copy node, and start a BFS from it. For each neighbor of the current node: if it has no copy yet, make one and add the neighbor to the queue. ' +
    'Then link the current node\'s copy to the neighbor\'s copy. Every node and every edge is handled once.',
  complexity: { time: 'O(V + E)', space: 'O(V) for the map and the queue' },
  functionName: 'cloneGraph',
  code:
    `function cloneGraph(node) {
    if (node === null) {
        return null;
    }
    const copies = new Map();
    copies.set(node, new Node(node.val));
    const queue = [node];
    while (queue.length > 0) {
        const curr = queue.shift();
        for (const nb of curr.neighbors) {
            if (!copies.has(nb)) {
                copies.set(nb, new Node(nb.val));
                queue.push(nb);
            }
            copies.get(curr).neighbors.push(copies.get(nb));
        }
    }
    return copies.get(node);
}` + GRAPH_NODE,
  python: {
    functionName: 'clone_graph',
    approach:
      'Copy node, and start a BFS from it. For each neighbor of the current node: if it has no copy yet, make one and add the neighbor to the queue. ' +
      'Then link the current node\'s copy to the neighbor\'s copy. Every node and every edge is handled once. ' +
      'The queue is a deque, because popleft() is O(1). On a list, pop(0) is O(n).',
    complexity: { time: 'O(V + E)', space: 'O(V) for the dict and the queue' },
    code: `from collections import deque


class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []


def clone_graph(node: Node | None) -> Node | None:
    if node is None:
        return None
    copies = {node: Node(node.val)}
    queue = deque([node])
    while queue:
        curr = queue.popleft()
        for nb in curr.neighbors:
            if nb not in copies:
                copies[nb] = Node(nb.val)
                queue.append(nb)
            copies[curr].neighbors.append(copies[nb])
    return copies[node]`,
    lines: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 15, 18],
    watch: ['curr.val', 'nb.val', 'len(copies)'],
    iterationColumns: ['curr.val', 'len(copies)'],
  },
  watch: ['curr?.val', 'nb?.val', 'copies.size'],
  iterationColumns: ['curr?.val', 'copies.size'],
  cases: CASES,
  visualize(ctx) {
    const [orig, copy] = drawBoth(ctx, 'queue');
    let message: Visual['message'];
    if (ctx.line === 12) message = { text: `First time at node ${(ctx.vars.nb as N).val}: copy it`, tone: 'info' };
    if (ctx.line === 15) message = { text: `Link copy ${(ctx.vars.curr as N).val} to copy ${(ctx.vars.nb as N).val}`, tone: 'info' };
    return visual(ctx, [orig, copy], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const cloneGraph = defineProblem({
  id: 'clone-graph',
  title: 'Clone Graph',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/clone-graph',
  description:
    'Given a node in a connected undirected graph, return a deep copy of the graph. Each node has an integer val and a list of its neighbors. ' +
    'The input graph is given as an adjacency list: list i holds the neighbors of node i + 1, and the input node is node 1.',
  solutions: [twoPasses, oneBfs],
});
