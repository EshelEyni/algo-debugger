import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Validate Binary Search Tree (NeetCode 150 · Trees)
 * In a valid BST, every node in a left subtree is smaller than the node, and every node in a right subtree is bigger.
 * Checking only a node against its children is not enough: in [5, 4, 6, null, null, 3, 7], 3 is under 6 but also right of 5.
 *
 * Two solutions:
 * - In-order walk:   a BST read in-order (left, node, right) is strictly increasing; check each value against the previous one
 * - Bounds per node: each node must lie in an open range (low, high) set by its ancestors
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([2, 1, 3])], expected: true },
  { name: 'Example 2', args: [tree([1, 2, 3])], expected: false },
  { name: 'A deep mistake', args: [tree([5, 4, 6, null, null, 3, 7])], expected: false },
];

const bound = (x: Value) => (x === Infinity ? '∞' : x === -Infinity ? '−∞' : String(x));

// ════════════════════════════ Solution 1: In-order walk ════════════════════════════
const inorder: SolutionSource = {
  name: 'In-order walk',
  approach:
    'Walk the tree in-order with a stack: go left as far as possible, pushing nodes; then pop one, visit it, and move to its right child. ' +
    'In a valid BST this visits the values in strictly increasing order. So each value must be bigger than the previous one (prev).',
  complexity: { time: 'O(n)', space: 'O(h), h = the height' },
  functionName: 'isValidBST',
  code: `function isValidBST(root) {
    const stack = [];
    let node = root;
    let prev = -Infinity;
    while (node !== null || stack.length > 0) {
        while (node !== null) {
            stack.push(node);
            node = node.left;
        }
        node = stack.pop();
        if (node.val <= prev) {
            return false;
        }
        prev = node.val;
        node = node.right;
    }
    return true;
}`,
  python: {
    functionName: 'is_valid_bst',
    code: `def is_valid_bst(root: TreeNode | None) -> bool:
    stack = []
    node = root
    prev = float("-inf")
    while node or stack:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        if node.val <= prev:
            return False
        prev = node.val
        node = node.right
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 14, 15, 17],
    watch: ['node', 'prev', 'len(stack)'],
    iterationColumns: ['node and node.val', 'prev'],
  },
  watch: ['node', 'prev', 'stack.length'],
  iterationColumns: ['node && node.val', 'prev'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (yellow: on the stack)', v.root);
    for (const n of (v.stack as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const node = v.node as Record<string, Value> | undefined;
    let message: Visual['message'];
    if (node && ctx.line === 11 && ctx.kind === 'test') {
      t.paint(node, ctx.cond ? 'mismatch' : 'match');
      message = ctx.cond
        ? { text: `${node.val} comes after ${bound(v.prev)} in order, but is not bigger`, tone: 'danger' }
        : { text: `${node.val} > ${bound(v.prev)}: still increasing`, tone: 'success' };
    }
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)')], message);
  },
};

// ════════════════════════════ Solution 2: Bounds per node ════════════════════════════
const bounds: SolutionSource = {
  name: 'Bounds per node',
  approach:
    'Every node has an allowed open range (low, high). The root may be anything: (−∞, ∞). Its left child must also be below the root: ' +
    '(low, node.val). Its right child must be above it: (node.val, high). Check each node against its own range, with a stack of [node, low, high].',
  complexity: { time: 'O(n)', space: 'O(h), h = the height' },
  functionName: 'isValidBST',
  code: `function isValidBST(root) {
    const stack = [[root, -Infinity, Infinity]];
    while (stack.length > 0) {
        const [node, low, high] = stack.pop();
        if (node === null) {
            continue;
        }
        if (node.val <= low || node.val >= high) {
            return false;
        }
        stack.push([node.left, low, node.val]);
        stack.push([node.right, node.val, high]);
    }
    return true;
}`,
  python: {
    functionName: 'is_valid_bst',
    code: `def is_valid_bst(root: TreeNode | None) -> bool:
    stack = [(root, float("-inf"), float("inf"))]
    while stack:
        node, low, high = stack.pop()
        if node is None:
            continue
        if not low < node.val < high:
            return False
        stack.append((node.left, low, node.val))
        stack.append((node.right, node.val, high))
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 14],
    watch: ['node', 'low', 'high'],
    iterationColumns: ['node and node.val', 'low', 'high'],
  },
  watch: ['node', 'low', 'high'],
  iterationColumns: ['node && node.val', 'low', 'high'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root', v.root);
    const stack = (v.stack as Value[][] | undefined) ?? [];
    for (const [n, lo, hi] of stack) if (n) t.paint(n, 'compare').note(n, `(${bound(lo)}, ${bound(hi)})`);
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const node = v.node as Record<string, Value> | undefined;
    if (node) t.note(node, `(${bound(v.low)}, ${bound(v.high)})`);
    let message: Visual['message'];
    if (node && ctx.line === 8 && ctx.kind === 'test') {
      t.paint(node, ctx.cond ? 'mismatch' : 'match');
      message = ctx.cond
        ? { text: `${node.val} is outside (${bound(v.low)}, ${bound(v.high)})`, tone: 'danger' }
        : { text: `${node.val} is inside (${bound(v.low)}, ${bound(v.high)})`, tone: 'success' };
    }
    const items = array(
      'stack-ranges',
      stack.map(([n]) => (n === null ? null : (n as Record<string, Value>).val)),
      'stack (top →), range below',
    );
    items.indexLabels = stack.map(([, lo, hi]) => `${bound(lo)}..${bound(hi)}`);
    return visual(ctx, [t.g, items], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const validateBinarySearchTree = defineProblem({
  id: 'validate-binary-search-tree',
  title: 'Validate Binary Search Tree',
  difficulty: 'Medium',
  category: 'Trees',
  url: 'https://neetcode.io/problems/valid-binary-search-tree',
  description:
    'You are given the root of a binary tree. Return true if it is a valid binary search tree: for every node, all values in its left subtree ' +
    'are smaller than it, all values in its right subtree are bigger, and both subtrees are valid binary search trees too.',
  solutions: [inorder, bounds],
});
