import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Binary Tree Right Side View (NeetCode 150 · Trees)
 * Standing on the right of the tree, you see the rightmost node of each level. Return their values, top to bottom.
 *
 * Two solutions:
 * - Queue, one level at a time: the last node of each level is the one you see
 * - Stack, right side first:    depth first, right before left; the first node reached at each depth is the one you see
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3])], expected: [1, 3] },
  { name: 'Example 2', args: [tree([1, 2, 3, 4, 5, 6, 7])], expected: [1, 3, 7] },
  { name: 'A deep left branch', args: [tree([1, 2, 3, 4])], expected: [1, 3, 4] },
];

// ════════════════════════════ Solution 1: Queue, one level at a time ════════════════════════════
const bfs: SolutionSource = {
  name: 'Queue, one level at a time',
  approach:
    'Breadth first search, one level per round. Inside a round, nodes come out from left to right, ' +
    'so the last node of the round (i === size - 1) is the rightmost one of that level.',
  complexity: { time: 'O(n)', space: 'O(w), w = the widest level' },
  functionName: 'rightSideView',
  code: `function rightSideView(root) {
    const res = [];
    const queue = root === null ? [] : [root];
    while (queue.length > 0) {
        const size = queue.length;
        for (let i = 0; i < size; i++) {
            const node = queue.shift();
            if (i === size - 1) {
                res.push(node.val);
            }
            if (node.left !== null) {
                queue.push(node.left);
            }
            if (node.right !== null) {
                queue.push(node.right);
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'right_side_view',
    code: `from collections import deque


def right_side_view(root: TreeNode | None) -> list[int]:
    res = []
    queue = deque([root] if root else [])
    while queue:
        size = len(queue)
        for i in range(size):
            node = queue.popleft()
            if i == size - 1:
                res.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
    return res`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 15, 19],
    watch: ['size', 'i', 'node', 'res'],
    iterationColumns: ['size', 'res'],
    approach:
      'Breadth first search, one level per round. Inside a round, nodes come out from left to right, ' +
      'so the last node of the round (i == size - 1) is the rightmost one of that level. ' +
      'The queue is a deque, because popleft() is O(1) and pop(0) on a list is O(n).',
  },
  watch: ['size', 'i', 'node', 'res'],
  iterationColumns: ['size', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (green: seen from the right)', v.root);
    for (const n of (v.queue as Value[] | undefined) ?? []) t.paint(n, 'compare');
    const res = (v.res as Value[] | undefined) ?? [];
    for (const n of t.nodes) if (res.includes(n.val)) t.paint(n, 'match');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    const node = v.node as Record<string, Value> | undefined;
    if (ctx.line === 9) message = { text: `${node?.val} is the last node of its level`, tone: 'success' };
    return visual(ctx, [t.g, nodeArray('queue', v.queue as Value[] | undefined, 'queue (front →)'), array('res', res)], message);
  },
};

// ════════════════════════════ Solution 2: Stack, right side first ════════════════════════════
const dfs: SolutionSource = {
  name: 'Stack, right side first',
  approach:
    'Depth first search with a stack of [node, depth] pairs. Push the left child first, so the right child comes out first. ' +
    'Then the first node reached at each depth is the rightmost one there. A new depth shows as depth === res.length.',
  complexity: { time: 'O(n)', space: 'O(h), h = the height' },
  functionName: 'rightSideView',
  code: `function rightSideView(root) {
    const res = [];
    const stack = root === null ? [] : [[root, 0]];
    while (stack.length > 0) {
        const [node, depth] = stack.pop();
        if (depth === res.length) {
            res.push(node.val);
        }
        if (node.left !== null) {
            stack.push([node.left, depth + 1]);
        }
        if (node.right !== null) {
            stack.push([node.right, depth + 1]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'right_side_view',
    code: `def right_side_view(root: TreeNode | None) -> list[int]:
    res = []
    stack = [(root, 0)] if root else []
    while stack:
        node, depth = stack.pop()
        if depth == len(res):
            res.append(node.val)
        if node.left:
            stack.append((node.left, depth + 1))
        if node.right:
            stack.append((node.right, depth + 1))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 16],
    watch: ['node', 'depth', 'res'],
    iterationColumns: ['node.val', 'depth', 'res'],
    approach:
      'Depth first search with a stack of (node, depth) pairs. Push the left child first, so the right child comes out first. ' +
      'Then the first node reached at each depth is the rightmost one there. A new depth shows as depth == len(res).',
  },
  watch: ['node', 'depth', 'res'],
  iterationColumns: ['node.val', 'depth', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (green: seen from the right)', v.root);
    const stack = v.stack as Value[][] | undefined;
    for (const [n] of stack ?? []) t.paint(n, 'compare');
    const res = (v.res as Value[] | undefined) ?? [];
    for (const n of t.nodes) if (res.includes(n.val)) t.paint(n, 'match');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    const node = v.node as Record<string, Value> | undefined;
    if (ctx.line === 7) message = { text: `${node?.val} is the first node at depth ${v.depth}`, tone: 'success' };
    return visual(ctx, [t.g, nodeArray('stack', stack, 'stack (top →), depth below'), array('res', res)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const binaryTreeRightSideView = defineProblem({
  id: 'binary-tree-right-side-view',
  title: 'Binary Tree Right Side View',
  difficulty: 'Medium',
  category: 'Trees',
  url: 'https://neetcode.io/problems/binary-tree-right-side-view',
  description:
    'You are given the root of a binary tree. Imagine standing on its right side. Return the values of the nodes you can see, from top to bottom.',
  solutions: [bfs, dfs],
});
