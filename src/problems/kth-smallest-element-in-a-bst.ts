import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Kth Smallest Element in a BST (NeetCode 150 · Trees)
 * Two solutions:
 * - Collect and sort:  gather every value, sort, take index k - 1 (ignores the BST order)
 * - In-order walk:     a BST read in-order gives the values in increasing order; stop at the k-th one
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([2, 1, 3]), 1], expected: 1 },
  { name: 'Example 2', args: [tree([4, 3, 5, 2, null]), 4], expected: 5 },
  { name: 'A bigger tree', args: [tree([5, 3, 6, 2, 4, null, null, 1]), 3], expected: 3 },
];

// ════════════════════════════ Solution 1: Collect and sort ════════════════════════════
const collect: SolutionSource = {
  name: 'Collect and sort',
  approach:
    'Visit every node with a stack and collect its value. Sort the values; the k-th smallest is at index k - 1. ' +
    'This works for any binary tree, but it does not use the BST order, so it costs O(n log n).',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'kthSmallest',
  code: `function kthSmallest(root, k) {
    const values = [];
    const stack = [root];
    while (stack.length > 0) {
        const node = stack.pop();
        values.push(node.val);
        if (node.left !== null) {
            stack.push(node.left);
        }
        if (node.right !== null) {
            stack.push(node.right);
        }
    }
    values.sort((a, b) => a - b);
    return values[k - 1];
}`,
  python: {
    functionName: 'kth_smallest',
    code: `def kth_smallest(root: TreeNode, k: int) -> int:
    values = []
    stack = [root]
    while stack:
        node = stack.pop()
        values.append(node.val)
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    values.sort()
    return values[k - 1]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 14, 15],
    watch: ['node', 'values'],
    iterationColumns: ['node.val', 'values'],
  },
  watch: ['node', 'values'],
  iterationColumns: ['node.val', 'values'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root', v.root);
    const values = (v.values as Value[] | undefined) ?? [];
    for (const n of t.nodes) if (values.includes(n.val)) t.paint(n, 'done');
    for (const n of (v.stack as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const a = array('values', values);
    let message: Visual['message'];
    if (ctx.line === 15 || ctx.done) {
      const k = (v.k as number) - 1;
      pointer(a, 'k - 1', k, 'green');
      mark(a, [[k, 'match']]);
      lift(a, k);
      if (ctx.line === 15) message = { text: `Sorted: the ${v.k}-th smallest is ${values[k]}`, tone: 'success' };
    }
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)'), a], message);
  },
};

// ════════════════════════════ Solution 2: In-order walk ════════════════════════════
const inorder: SolutionSource = {
  name: 'In-order walk',
  approach:
    'Walk the tree in-order with a stack: go left as far as possible, pushing nodes; then pop one and visit it, and move to its right child. ' +
    'In a BST, nodes come out from smallest to biggest. Count them, and return the k-th one. It stops early, after O(h + k) steps.',
  complexity: { time: 'O(h + k), h = the height', space: 'O(h)' },
  functionName: 'kthSmallest',
  code: `function kthSmallest(root, k) {
    const stack = [];
    let node = root;
    let count = 0;
    while (node !== null || stack.length > 0) {
        while (node !== null) {
            stack.push(node);
            node = node.left;
        }
        node = stack.pop();
        count++;
        if (count === k) {
            return node.val;
        }
        node = node.right;
    }
    return -1;
}`,
  python: {
    functionName: 'kth_smallest',
    code: `def kth_smallest(root: TreeNode, k: int) -> int:
    stack = []
    node = root
    count = 0
    while node or stack:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        count += 1
        if count == k:
            return node.val
        node = node.right
    return -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17],
    watch: ['node', 'count', 'len(stack)'],
    iterationColumns: ['node and node.val', 'count'],
  },
  watch: ['node', 'count', 'stack.length'],
  iterationColumns: ['node && node.val', 'count'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (yellow: on the stack)', v.root);
    for (const n of (v.stack as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const node = v.node as Record<string, Value> | undefined;
    let message: Visual['message'];
    if (node && ctx.line === 12 && ctx.kind === 'test') {
      t.note(node, `#${v.count}`);
      if (ctx.cond) t.paint(node, 'match');
      message = ctx.cond
        ? { text: `${node.val} is the ${v.count}-th smallest: the answer`, tone: 'success' }
        : { text: `${node.val} is the ${v.count}-th smallest`, tone: 'info' };
    }
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const kthSmallestElementInABst = defineProblem({
  id: 'kth-smallest-element-in-a-bst',
  title: 'Kth Smallest Element in a BST',
  difficulty: 'Medium',
  category: 'Trees',
  url: 'https://neetcode.io/problems/kth-smallest-integer-in-bst',
  description:
    'You are given the root of a binary search tree and an integer k. Return the k-th smallest value (counting from 1) among all the values in the tree.',
  solutions: [collect, inorder],
});
