import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Diameter of Binary Tree (NeetCode 150 · Trees)
 * The diameter is the longest path between any two nodes, counted in edges. The path bends at one
 * highest node, so it is height(left) + height(right) at that node, for the best node.
 *
 * Two solutions:
 * - Height at every node: visit each node and compute both heights with a helper (O(n²))
 * - One post-order pass:  compute each node's height once, children before parents, and keep the best sum (O(n))
 *
 * The app steps one function and not recursive calls: the helper height() runs inside one step.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, null, 2, 3, 4, 5])], expected: 3 },
  { name: 'Example 2', args: [tree([1, 2, 3])], expected: 2 },
  { name: 'The path skips the root', args: [tree([1, 2, null, 3, 4, 5, null, null, 6])], expected: 4 },
];

// ════════════════════════════ Solution 1: Height at every node ════════════════════════════
const brute: SolutionSource = {
  name: 'Height at every node',
  approach:
    'Visit every node. At each one, the longest path that bends there is height(node.left) + height(node.right), ' +
    'where height counts the nodes on the longest path down. Keep the biggest. ' +
    'height() walks the whole subtree each time, so this is O(n²) for a long, thin tree.',
  complexity: { time: 'O(n²)', space: 'O(h) for the stack and the helper, h = the height' },
  functionName: 'diameterOfBinaryTree',
  code: `function diameterOfBinaryTree(root) {
    let best = 0;
    const stack = root === null ? [] : [root];
    while (stack.length > 0) {
        const node = stack.pop();
        const left = height(node.left);
        const right = height(node.right);
        best = Math.max(best, left + right);
        if (node.left !== null) {
            stack.push(node.left);
        }
        if (node.right !== null) {
            stack.push(node.right);
        }
    }
    return best;
}

// The number of nodes on the longest path down from node.
function height(node) {
    if (node === null) {
        return 0;
    }
    return 1 + Math.max(height(node.left), height(node.right));
}`,
  python: {
    functionName: 'diameter_of_binary_tree',
    code: `def diameter_of_binary_tree(root: TreeNode | None) -> int:
    best = 0
    stack = [root] if root else []
    while stack:
        node = stack.pop()
        left = height(node.left)
        right = height(node.right)
        best = max(best, left + right)
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return best


# The number of nodes on the longest path down from node.
def height(node: TreeNode | None) -> int:
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 16, 0, 0, 0, 0, 0, 0, 0],
    watch: ['node', 'left', 'right', 'best'],
    iterationColumns: ['node.val', 'left', 'right', 'best'],
  },
  watch: ['node', 'left', 'right', 'best'],
  iterationColumns: ['node.val', 'left', 'right', 'best'],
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
    if (ctx.line === 8) {
      const sum = (v.left as number) + (v.right as number);
      message = { text: `A path through ${node?.val}: ${v.left} + ${v.right} = ${sum} edges`, tone: sum > (v.best as number) ? 'success' : 'info' };
    }
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)')], message);
  },
};

// ════════════════════════════ Solution 2: One post-order pass ════════════════════════════
const postorder: SolutionSource = {
  name: 'One post-order pass',
  approach:
    'Handle children before their parent (post-order), with a stack of [node, childrenDone] pairs. ' +
    'The first time a node is popped, push it back as done, then its children. The second time, both children ' +
    'already have a height in the map: the path through the node is left + right, and its own height is 1 + the bigger one.',
  complexity: { time: 'O(n)', space: 'O(n) for the map' },
  functionName: 'diameterOfBinaryTree',
  code: `function diameterOfBinaryTree(root) {
    const height = new Map();
    let best = 0;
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
        best = Math.max(best, left + right);
        height.set(node, 1 + Math.max(left, right));
    }
    return best;
}`,
  python: {
    functionName: 'diameter_of_binary_tree',
    code: `def diameter_of_binary_tree(root: TreeNode | None) -> int:
    height = {}
    best = 0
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
        best = max(best, left + right)
        height[node] = 1 + max(left, right)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 21],
    vars: { children_done: 'childrenDone' },
    watch: ['node', 'left', 'right', 'best'],
    iterationColumns: ['node and node.val', 'children_done', 'best'],
    approach:
      'Handle children before their parent (post-order), with a stack of (node, children_done) pairs. ' +
      'The first time a node is popped, push it back as done, then its children. The second time, both children ' +
      'already have a height in the dict. height.get(child, 0) gives 0 for a missing child. ' +
      'The path through the node is left + right, and its own height is 1 + the bigger one.',
    complexity: { time: 'O(n)', space: 'O(n) for the dict' },
  },
  watch: ['node', 'left', 'right', 'best'],
  iterationColumns: ['node && node.val', 'childrenDone', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (green: height known)', v.root);
    const height = v.height as Map<Value, Value> | undefined;
    height?.forEach((h, n) => {
      t.paint(n, 'match');
      t.note(n, `h ${h}`);
    });
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    const node = v.node as Record<string, Value> | undefined;
    if (ctx.line === 18) {
      const sum = (v.left as number) + (v.right as number);
      message = { text: `A path through ${node?.val}: ${v.left} + ${v.right} = ${sum} edges`, tone: sum > (v.best as number) ? 'success' : 'info' };
    }
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →), children done? below')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const diameterOfBinaryTree = defineProblem({
  id: 'diameter-of-binary-tree',
  title: 'Diameter of Binary Tree',
  difficulty: 'Easy',
  category: 'Trees',
  url: 'https://neetcode.io/problems/binary-tree-diameter',
  description:
    'You are given the root of a binary tree. Return the length of its diameter: the longest path between any two nodes, ' +
    'counted in edges. The path does not have to pass through the root.',
  solutions: [brute, postorder],
});
