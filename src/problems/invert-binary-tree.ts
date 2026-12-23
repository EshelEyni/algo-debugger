import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Invert Binary Tree (NeetCode 150 · Trees)
 * Swap the left and right child of every node. Any visiting order works, as long as every node is visited once.
 *
 * Two solutions:
 * - Breadth first: a queue visits the tree level by level
 * - Depth first:   an explicit stack, like recursion would use
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3, 4, 5, 6, 7])], expected: tree([1, 3, 2, 7, 6, 5, 4]) },
  { name: 'Example 2', args: [tree([3, 2, 1])], expected: tree([3, 1, 2]) },
  { name: 'Example 3', args: [tree([])], expected: null },
];

/** The tree with the current node, and the nodes still waiting (yellow). */
function draw(ctx: StepContext, waiting: string, waitLabel: string): Visual {
  const v = ctx.vars;
  const t = drawTree('root', 'root (yellow: waiting)', v.root);
  for (const n of (v[waiting] as Value[] | undefined) ?? []) t.paint(n, 'compare');
  t.paint(v.node, 'active');
  t.point('node', v.node, 'blue');
  let message: Visual['message'];
  const node = v.node as Record<string, Value> | undefined;
  if (node && ctx.line === 9) message = { text: `Swap the children of ${node.val}`, tone: 'info' };
  return visual(ctx, [t.g, nodeArray(waiting, v[waiting] as Value[] | undefined, waitLabel)], message);
}

// ════════════════════════════ Solution 1: Breadth first ════════════════════════════
const bfs: SolutionSource = {
  name: 'Breadth first',
  approach:
    'Put the root in a queue. Take a node from the front, swap its left and right child, and add its children to the back. ' +
    'Stop when the queue is empty. Each node is swapped once, so the whole tree is mirrored.',
  complexity: { time: 'O(n)', space: 'O(n) for the queue' },
  functionName: 'invertTree',
  code: `function invertTree(root) {
    if (root === null) {
        return null;
    }
    const queue = [root];
    while (queue.length > 0) {
        const node = queue.shift();
        const left = node.left;
        node.left = node.right;
        node.right = left;
        if (node.left !== null) {
            queue.push(node.left);
        }
        if (node.right !== null) {
            queue.push(node.right);
        }
    }
    return root;
}`,
  python: {
    functionName: 'invert_tree',
    code: `from collections import deque


def invert_tree(root: TreeNode | None) -> TreeNode | None:
    if root is None:
        return None
    queue = deque([root])
    while queue:
        node = queue.popleft()
        node.left, node.right = node.right, node.left
        if node.left:
            queue.append(node.left)
        if node.right:
            queue.append(node.right)
    return root`,
    lines: [0, 0, 0, 1, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 18],
    watch: ['node', 'len(queue)'],
    iterationColumns: ['node.val', 'len(queue)'],
    approach:
      'Put the root in a queue (a deque). Take a node from the front, swap its left and right child, and add its children to the back. ' +
      'Python swaps in one line and needs no extra variable. Stop when the queue is empty. ' +
      'Each node is swapped once, so the whole tree is mirrored.',
  },
  watch: ['node', 'queue.length'],
  iterationColumns: ['node.val', 'queue.length'],
  cases: CASES,
  visualize(ctx) {
    return draw(ctx, 'queue', 'queue (front →)');
  },
};

// ════════════════════════════ Solution 2: Depth first ════════════════════════════
const dfs: SolutionSource = {
  name: 'Depth first',
  approach:
    'The same swap, but with a stack instead of a queue. Pop a node, swap its children, and push them. ' +
    'The stack goes deep into one branch first, the way a recursive solution would.',
  complexity: { time: 'O(n)', space: 'O(h) for the stack, h = the height' },
  functionName: 'invertTree',
  code: `function invertTree(root) {
    if (root === null) {
        return null;
    }
    const stack = [root];
    while (stack.length > 0) {
        const node = stack.pop();
        const left = node.left;
        node.left = node.right;
        node.right = left;
        if (node.left !== null) {
            stack.push(node.left);
        }
        if (node.right !== null) {
            stack.push(node.right);
        }
    }
    return root;
}`,
  python: {
    functionName: 'invert_tree',
    code: `def invert_tree(root: TreeNode | None) -> TreeNode | None:
    if root is None:
        return None
    stack = [root]
    while stack:
        node = stack.pop()
        node.left, node.right = node.right, node.left
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return root`,
    lines: [1, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 18],
    watch: ['node', 'len(stack)'],
    iterationColumns: ['node.val', 'len(stack)'],
  },
  watch: ['node', 'stack.length'],
  iterationColumns: ['node.val', 'stack.length'],
  cases: CASES,
  visualize(ctx) {
    return draw(ctx, 'stack', 'stack (top →)');
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const invertBinaryTree = defineProblem({
  id: 'invert-binary-tree',
  title: 'Invert Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  url: 'https://neetcode.io/problems/invert-a-binary-tree',
  description: 'You are given the root of a binary tree. Invert the tree (mirror it: swap the left and right child of every node), and return its root.',
  solutions: [bfs, dfs],
});
