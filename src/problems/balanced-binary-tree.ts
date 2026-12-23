import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Balanced Binary Tree (NeetCode 150 · Trees)
 * A tree is balanced when, at every node, the heights of the left and right subtrees differ by at most 1.
 *
 * Two solutions:
 * - Check every node:     visit each node and compute both heights with a helper (O(n²))
 * - One post-order pass:  compute each height once, children first, and stop at the first bad node (O(n))
 *
 * The app steps one function and not recursive calls: the helper height() runs inside one step.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3, null, null, 4])], expected: true },
  { name: 'Example 2', args: [tree([1, 2, 3, null, null, 4, null, 5])], expected: false },
  { name: 'Example 3', args: [tree([])], expected: true },
];

// ════════════════════════════ Solution 1: Check every node ════════════════════════════
const brute: SolutionSource = {
  name: 'Check every node',
  approach:
    'Visit every node with a stack. At each node, compute the height of the left and the right subtree with a helper. ' +
    'If they differ by more than 1, the tree is not balanced. height() walks the whole subtree each time, so this is at most O(n²).',
  complexity: { time: 'O(n²)', space: 'O(h), h = the height' },
  functionName: 'isBalanced',
  code: `function isBalanced(root) {
    const stack = root === null ? [] : [root];
    while (stack.length > 0) {
        const node = stack.pop();
        const left = height(node.left);
        const right = height(node.right);
        if (Math.abs(left - right) > 1) {
            return false;
        }
        if (node.left !== null) {
            stack.push(node.left);
        }
        if (node.right !== null) {
            stack.push(node.right);
        }
    }
    return true;
}

// The number of nodes on the longest path down from node.
function height(node) {
    if (node === null) {
        return 0;
    }
    return 1 + Math.max(height(node.left), height(node.right));
}`,
  python: {
    functionName: 'is_balanced',
    code: `def is_balanced(root: TreeNode | None) -> bool:
    stack = [root] if root else []
    while stack:
        node = stack.pop()
        left = height(node.left)
        right = height(node.right)
        if abs(left - right) > 1:
            return False
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return True


# The number of nodes on the longest path down from node.
def height(node: TreeNode | None) -> int:
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 13, 14, 17, 0, 0, 0, 0, 0, 0, 0],
    watch: ['node', 'left', 'right'],
    iterationColumns: ['node.val', 'left', 'right'],
  },
  watch: ['node', 'left', 'right'],
  iterationColumns: ['node.val', 'left', 'right'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root', v.root);
    for (const n of (v.stack as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const node = v.node as Record<string, Value> | undefined;
    if (node && v.left !== undefined) t.note(node.left, `h ${v.left}`);
    if (node && v.right !== undefined) t.note(node.right, `h ${v.right}`);
    let message: Visual['message'];
    if (ctx.line === 7 && ctx.kind === 'test') {
      if (ctx.cond) t.paint(v.node, 'mismatch');
      message = ctx.cond
        ? { text: `At ${node?.val} the heights are ${v.left} and ${v.right}: not balanced`, tone: 'danger' }
        : { text: `At ${node?.val} the heights are ${v.left} and ${v.right}: fine`, tone: 'info' };
    }
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)')], message);
  },
};

// ════════════════════════════ Solution 2: One post-order pass ════════════════════════════
const postorder: SolutionSource = {
  name: 'One post-order pass',
  approach:
    'Handle children before their parent, with a stack of [node, childrenDone] pairs. When a node comes back with its children done, ' +
    'both heights are in the map. If they differ by more than 1, return false at once. Otherwise store 1 + the bigger height. ' +
    'Each height is computed once.',
  complexity: { time: 'O(n)', space: 'O(n) for the map' },
  functionName: 'isBalanced',
  code: `function isBalanced(root) {
    const height = new Map();
    const stack = [[root, false]];
    while (stack.length > 0) {
        const [node, childrenDone] = stack.pop();
        if (node === null) {
            continue;
        }
        if (!childrenDone) {
            stack.push([node, true]);
            stack.push([node.right, false]);
            stack.push([node.left, false]);
            continue;
        }
        const left = height.get(node.left) ?? 0;
        const right = height.get(node.right) ?? 0;
        if (Math.abs(left - right) > 1) {
            return false;
        }
        height.set(node, 1 + Math.max(left, right));
    }
    return true;
}`,
  python: {
    functionName: 'is_balanced',
    code: `def is_balanced(root: TreeNode | None) -> bool:
    height = {}
    stack = [(root, False)]
    while stack:
        node, children_done = stack.pop()
        if node is None:
            continue
        if not children_done:
            stack.append((node, True))
            stack.append((node.right, False))
            stack.append((node.left, False))
            continue
        left = height.get(node.left, 0)
        right = height.get(node.right, 0)
        if abs(left - right) > 1:
            return False
        height[node] = 1 + max(left, right)
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 15, 16, 17, 18, 20, 22],
    vars: { children_done: 'childrenDone' },
    watch: ['node', 'left', 'right'],
    iterationColumns: ['node and node.val', 'children_done'],
    approach:
      'Handle children before their parent, with a stack of (node, children_done) pairs. When a node comes back with its children done, ' +
      'both heights are in the dict. height.get(child, 0) gives 0 for a missing child. If the heights differ by more than 1, return False at once. ' +
      'Otherwise store 1 + the bigger height. Each height is computed once.',
    complexity: { time: 'O(n)', space: 'O(n) for the dict' },
  },
  watch: ['node', 'left', 'right'],
  iterationColumns: ['node && node.val', 'childrenDone'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (green: balanced, height known)', v.root);
    (v.height as Map<Value, Value> | undefined)?.forEach((h, n) => {
      t.paint(n, 'match');
      t.note(n, `h ${h}`);
    });
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    const node = v.node as Record<string, Value> | undefined;
    if (ctx.line === 17 && ctx.kind === 'test') {
      if (ctx.cond) t.paint(v.node, 'mismatch');
      message = ctx.cond
        ? { text: `At ${node?.val} the heights are ${v.left} and ${v.right}: not balanced`, tone: 'danger' }
        : { text: `At ${node?.val} the heights are ${v.left} and ${v.right}: fine`, tone: 'info' };
    }
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →), children done? below')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const balancedBinaryTree = defineProblem({
  id: 'balanced-binary-tree',
  title: 'Balanced Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  url: 'https://neetcode.io/problems/balanced-binary-tree',
  description:
    'You are given a binary tree. Return true if it is height-balanced: at every node, the heights of the left and right subtrees differ by at most 1.',
  solutions: [brute, postorder],
});
