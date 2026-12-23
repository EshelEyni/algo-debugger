import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Maximum Depth of Binary Tree (NeetCode 150 · Trees)
 * The depth is the number of nodes on the longest path from the root down to a leaf.
 *
 * Two solutions:
 * - Level by level:      a queue holds one level at a time; count the levels
 * - Stack with depths:   depth first, each stack item remembers its node's depth
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3, null, null, 4])], expected: 3 },
  { name: 'Example 2', args: [tree([])], expected: 0 },
  { name: 'A long left branch', args: [tree([1, 2, 3, 4, null, null, null, 5])], expected: 4 },
];

// ════════════════════════════ Solution 1: Level by level ════════════════════════════
const levels: SolutionSource = {
  name: 'Level by level',
  approach:
    'Breadth first search, one level at a time. The queue starts with the root. Each round takes exactly the nodes ' +
    'of one level (queue.length of them) and adds their children, which form the next level. Count the rounds.',
  complexity: { time: 'O(n)', space: 'O(n) for the widest level' },
  functionName: 'maxDepth',
  code: `function maxDepth(root) {
    if (root === null) {
        return 0;
    }
    const queue = [root];
    let depth = 0;
    while (queue.length > 0) {
        depth++;
        const size = queue.length;
        for (let i = 0; i < size; i++) {
            const node = queue.shift();
            if (node.left !== null) {
                queue.push(node.left);
            }
            if (node.right !== null) {
                queue.push(node.right);
            }
        }
    }
    return depth;
}`,
  python: {
    functionName: 'max_depth',
    code: `from collections import deque


def max_depth(root: TreeNode | None) -> int:
    if root is None:
        return 0
    queue = deque([root])
    depth = 0
    while queue:
        depth += 1
        size = len(queue)
        for _ in range(size):
            node = queue.popleft()
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
    return depth`,
    lines: [0, 0, 0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 20],
    watch: ['depth', 'size', 'node'],
    iterationColumns: ['depth', 'len(queue)'],
    approach:
      'Breadth first search, one level at a time. The queue starts with the root. Each round takes exactly the nodes ' +
      'of one level (len(queue) of them) and adds their children, which form the next level. Count the rounds. ' +
      'The queue is a deque, because popleft() is O(1) and pop(0) on a list is O(n).',
  },
  watch: ['depth', 'size', 'node'],
  iterationColumns: ['depth', 'queue.length'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (yellow: in the queue)', v.root);
    for (const n of (v.queue as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    if (ctx.line === 9) message = { text: `Level ${v.depth} has ${(v.queue as Value[]).length} node(s)`, tone: 'info' };
    return visual(ctx, [t.g, nodeArray('queue', v.queue as Value[] | undefined, 'queue (front →)')], message);
  },
};

// ════════════════════════════ Solution 2: Stack with depths ════════════════════════════
const stackDepths: SolutionSource = {
  name: 'Stack with depths',
  approach:
    'Depth first search with a stack of [node, depth] pairs. Pop a pair, update the best depth seen, and push the children ' +
    'with depth + 1. The deepest node gives the answer.',
  complexity: { time: 'O(n)', space: 'O(h) for the stack, h = the height' },
  functionName: 'maxDepth',
  code: `function maxDepth(root) {
    if (root === null) {
        return 0;
    }
    const stack = [[root, 1]];
    let best = 0;
    while (stack.length > 0) {
        const [node, depth] = stack.pop();
        best = Math.max(best, depth);
        if (node.left !== null) {
            stack.push([node.left, depth + 1]);
        }
        if (node.right !== null) {
            stack.push([node.right, depth + 1]);
        }
    }
    return best;
}`,
  python: {
    functionName: 'max_depth',
    code: `def max_depth(root: TreeNode | None) -> int:
    if root is None:
        return 0
    stack = [(root, 1)]
    best = 0
    while stack:
        node, depth = stack.pop()
        best = max(best, depth)
        if node.left:
            stack.append((node.left, depth + 1))
        if node.right:
            stack.append((node.right, depth + 1))
    return best`,
    lines: [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 13, 14, 17],
    watch: ['node', 'depth', 'best'],
    iterationColumns: ['node.val', 'depth', 'best'],
  },
  watch: ['node', 'depth', 'best'],
  iterationColumns: ['node.val', 'depth', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (yellow: on the stack)', v.root);
    const stack = v.stack as Value[][] | undefined;
    for (const [n] of stack ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    if (v.node && v.depth !== undefined) t.note(v.node, `depth ${v.depth}`);
    let message: Visual['message'];
    if (ctx.line === 9 && (v.depth as number) > (v.best as number)) message = { text: `A deeper node: best = ${v.depth}`, tone: 'success' };
    return visual(ctx, [t.g, nodeArray('stack', stack, 'stack (top →), depth below')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const maximumDepthOfBinaryTree = defineProblem({
  id: 'maximum-depth-of-binary-tree',
  title: 'Maximum Depth of Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  url: 'https://neetcode.io/problems/depth-of-binary-tree',
  description:
    'You are given the root of a binary tree. Return its depth: the number of nodes on the longest path from the root down to the farthest leaf.',
  solutions: [levels, stackDepths],
});
