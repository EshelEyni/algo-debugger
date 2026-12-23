import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Count Good Nodes in Binary Tree (NeetCode 150 · Trees)
 * A node is good when no node on the path from the root to it has a bigger value.
 * So carry the biggest value seen on the path down: a node is good when it is at least that big.
 *
 * Two solutions:
 * - Stack (depth first):  each item is [node, biggest value on the path above it]
 * - Queue (breadth first): the same pairs, visited level by level
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([2, 1, 1, 3, null, 1, 5])], expected: 3 },
  { name: 'Example 2', args: [tree([1, 2, -1, 3, 4])], expected: 4 },
];

const code = (list: 'stack' | 'queue', take: string) => `function goodNodes(root) {
    let good = 0;
    const ${list} = [[root, -Infinity]];
    while (${list}.length > 0) {
        const [node, maxAbove] = ${list}.${take}();
        if (node.val >= maxAbove) {
            good++;
        }
        const max = Math.max(maxAbove, node.val);
        if (node.left !== null) {
            ${list}.push([node.left, max]);
        }
        if (node.right !== null) {
            ${list}.push([node.right, max]);
        }
    }
    return good;
}`;

/** Good nodes (green) and bad nodes (red) so far, the current node, and the waiting pairs. */
function draw(ctx: StepContext, list: 'stack' | 'queue', label: string): Visual {
  const v = ctx.vars;
  const t = drawTree('root', 'root (green: good, red: not good)', v.root);
  const waiting = (v[list] as Value[][] | undefined) ?? [];
  // Nodes not reached yet: everything under a waiting node or the current node. The rest are handled.
  const later = new Set<Value>();
  const todo: Value[] = [...waiting.map(([n]) => n), v.node].filter((n) => n && typeof n === 'object');
  while (todo.length) {
    const n = todo.pop() as Record<string, Value>;
    later.add(n);
    for (const c of [n.left, n.right]) if (c) todo.push(c);
  }
  // A handled node is good when no node above it is bigger (the parent list gives the path).
  const parent = new Map<Value, Record<string, Value>>();
  for (const n of t.nodes) for (const c of [n.left, n.right]) if (c) parent.set(c, n);
  for (const n of t.nodes) {
    if (later.has(n) || ctx.line === 1) continue;
    let ok = true;
    for (let p = parent.get(n); p; p = parent.get(p)) if ((p.val as number) > (n.val as number)) ok = false;
    t.paint(n, ok ? 'match' : 'mismatch');
  }
  for (const [n] of waiting) t.paint(n, 'compare');
  t.paint(v.node, 'active');
  t.point('node', v.node, 'blue');
  const node = v.node as Record<string, Value> | undefined;
  if (node && v.maxAbove !== undefined) t.note(node, `max above ${v.maxAbove === -Infinity ? '−∞' : v.maxAbove}`);
  let message: Visual['message'];
  if (node && ctx.line === 6 && ctx.kind === 'test') {
    t.paint(node, ctx.cond ? 'match' : 'mismatch');
    message = ctx.cond
      ? { text: `${node.val} ≥ every value above it: good`, tone: 'success' }
      : { text: `${v.maxAbove} above it is bigger than ${node.val}: not good`, tone: 'warning' };
  }
  return visual(ctx, [t.g, nodeArray(list, waiting, `${label}, max above below`)], message);
}

// ════════════════════════════ Solution 1: Stack (depth first) ════════════════════════════
const dfs: SolutionSource = {
  name: 'Stack (depth first)',
  approach:
    'Keep [node, maxAbove] pairs on a stack, where maxAbove is the biggest value on the path from the root down to the node\'s parent. ' +
    'The root starts with −∞. A node is good when node.val ≥ maxAbove. Its children get max(maxAbove, node.val).',
  complexity: { time: 'O(n)', space: 'O(h), h = the height' },
  functionName: 'goodNodes',
  code: code('stack', 'pop'),
  python: {
    functionName: 'good_nodes',
    code: `def good_nodes(root: TreeNode) -> int:
    good = 0
    stack = [(root, float("-inf"))]
    while stack:
        node, max_above = stack.pop()
        if node.val >= max_above:
            good += 1
        biggest = max(max_above, node.val)
        if node.left:
            stack.append((node.left, biggest))
        if node.right:
            stack.append((node.right, biggest))
    return good`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 17],
    vars: { max_above: 'maxAbove', biggest: 'max' },
    watch: ['node', 'max_above', 'good'],
    iterationColumns: ['node.val', 'max_above', 'good'],
    approach:
      'Keep (node, max_above) pairs on a stack, where max_above is the biggest value on the path from the root down to the node\'s parent. ' +
      'The root starts with −∞, written float("-inf"). A node is good when node.val ≥ max_above. Its children get max(max_above, node.val).',
  },
  watch: ['node', 'maxAbove', 'good'],
  iterationColumns: ['node.val', 'maxAbove', 'good'],
  cases: CASES,
  visualize(ctx) {
    return draw(ctx, 'stack', 'stack (top →)');
  },
};

// ════════════════════════════ Solution 2: Queue (breadth first) ════════════════════════════
const bfs: SolutionSource = {
  name: 'Queue (breadth first)',
  approach:
    'The same pairs and the same check, but in a queue, so the tree is visited level by level. ' +
    'Each pair carries its own path maximum, so the visiting order does not matter.',
  complexity: { time: 'O(n)', space: 'O(w), w = the widest level' },
  functionName: 'goodNodes',
  code: code('queue', 'shift'),
  python: {
    functionName: 'good_nodes',
    code: `from collections import deque


def good_nodes(root: TreeNode) -> int:
    good = 0
    queue = deque([(root, float("-inf"))])
    while queue:
        node, max_above = queue.popleft()
        if node.val >= max_above:
            good += 1
        biggest = max(max_above, node.val)
        if node.left:
            queue.append((node.left, biggest))
        if node.right:
            queue.append((node.right, biggest))
    return good`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 17],
    vars: { max_above: 'maxAbove', biggest: 'max' },
    watch: ['node', 'max_above', 'good'],
    iterationColumns: ['node.val', 'max_above', 'good'],
  },
  watch: ['node', 'maxAbove', 'good'],
  iterationColumns: ['node.val', 'maxAbove', 'good'],
  cases: CASES,
  visualize(ctx) {
    return draw(ctx, 'queue', 'queue (front →)');
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const countGoodNodesInBinaryTree = defineProblem({
  id: 'count-good-nodes-in-binary-tree',
  title: 'Count Good Nodes in Binary Tree',
  difficulty: 'Medium',
  category: 'Trees',
  url: 'https://neetcode.io/problems/count-good-nodes-in-binary-tree',
  description:
    'You are given the root of a binary tree. A node x is good if the path from the root to x has no node with a value bigger than x. ' +
    'Return the number of good nodes.',
  solutions: [dfs, bfs],
});
