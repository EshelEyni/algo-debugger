import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Binary Tree Level Order Traversal (NeetCode 150 · Trees)
 * Return the values level by level, from left to right: [[root], [its children], ...].
 *
 * Two solutions:
 * - Queue, one level at a time: breadth first; each round empties exactly one level
 * - Stack with depths:          depth first, left before right; each value goes into res[depth]
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3, 4, 5, 6, 7])], expected: [[1], [2, 3], [4, 5, 6, 7]] },
  { name: 'Example 2', args: [tree([1])], expected: [[1]] },
  { name: 'Example 3', args: [tree([])], expected: [] },
];

/** res as one row per level. */
function resRows(res: Value[][] | undefined) {
  return (res ?? []).map((row, d) => ({ ...array(`res-${d}`, row, `res[${d}]`), compact: true }));
}

// ════════════════════════════ Solution 1: Queue, one level at a time ════════════════════════════
const bfs: SolutionSource = {
  name: 'Queue, one level at a time',
  approach:
    'Breadth first search. At the start of each round, the queue holds exactly one level. Take that many nodes, ' +
    'collect their values in a new row, and add their children to the queue. The children form the next level.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'levelOrder',
  code: `function levelOrder(root) {
    const res = [];
    const queue = root === null ? [] : [root];
    while (queue.length > 0) {
        const row = [];
        const size = queue.length;
        for (let i = 0; i < size; i++) {
            const node = queue.shift();
            row.push(node.val);
            if (node.left !== null) {
                queue.push(node.left);
            }
            if (node.right !== null) {
                queue.push(node.right);
            }
        }
        res.push(row);
    }
    return res;
}`,
  python: {
    functionName: 'level_order',
    code: `from collections import deque


def level_order(root: TreeNode | None) -> list[list[int]]:
    res = []
    queue = deque([root] if root else [])
    while queue:
        row = []
        size = len(queue)
        for _ in range(size):
            node = queue.popleft()
            row.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        res.append(row)
    return res`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 17, 19],
    watch: ['row', 'size', 'node'],
    iterationColumns: ['size', 'row'],
  },
  watch: ['row', 'size', 'node'],
  iterationColumns: ['size', 'row'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (yellow: in the queue)', v.root);
    for (const n of (v.queue as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const row = v.row as Value[] | undefined;
    let message: Visual['message'];
    if (ctx.line === 17) message = { text: `Level ${(v.res as Value[]).length} is [${row?.join(', ')}]`, tone: 'success' };
    return visual(ctx, [t.g, nodeArray('queue', v.queue as Value[] | undefined, 'queue (front →)'), row ? array('row', row) : undefined, ...resRows(v.res as Value[][])], message);
  },
};

// ════════════════════════════ Solution 2: Stack with depths ════════════════════════════
const dfs: SolutionSource = {
  name: 'Stack with depths',
  approach:
    'Depth first search with a stack of [node, depth] pairs. Push the right child before the left one, so the left one comes out first. ' +
    'A node at depth d adds its value to res[d] (a new row when d is new). Within each depth, nodes come out from left to right, ' +
    'so every row is in order.',
  complexity: { time: 'O(n)', space: 'O(h) for the stack, h = the height' },
  functionName: 'levelOrder',
  code: `function levelOrder(root) {
    const res = [];
    const stack = root === null ? [] : [[root, 0]];
    while (stack.length > 0) {
        const [node, depth] = stack.pop();
        if (depth === res.length) {
            res.push([]);
        }
        res[depth].push(node.val);
        if (node.right !== null) {
            stack.push([node.right, depth + 1]);
        }
        if (node.left !== null) {
            stack.push([node.left, depth + 1]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'level_order',
    code: `def level_order(root: TreeNode | None) -> list[list[int]]:
    res = []
    stack = [(root, 0)] if root else []
    while stack:
        node, depth = stack.pop()
        if depth == len(res):
            res.append([])
        res[depth].append(node.val)
        if node.right:
            stack.append((node.right, depth + 1))
        if node.left:
            stack.append((node.left, depth + 1))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 17],
    watch: ['node', 'depth', 'res[depth] if depth < len(res) else None'],
    iterationColumns: ['node.val', 'depth'],
  },
  watch: ['node', 'depth', 'res[depth]'],
  iterationColumns: ['node.val', 'depth'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (yellow: on the stack)', v.root);
    const stack = v.stack as Value[][] | undefined;
    for (const [n] of stack ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    if (ctx.line === 7) message = { text: `First node at depth ${v.depth}: start a new row`, tone: 'info' };
    return visual(ctx, [t.g, nodeArray('stack', stack, 'stack (top →), depth below'), ...resRows(v.res as Value[][])], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const binaryTreeLevelOrderTraversal = defineProblem({
  id: 'binary-tree-level-order-traversal',
  title: 'Binary Tree Level Order Traversal',
  difficulty: 'Medium',
  category: 'Trees',
  url: 'https://neetcode.io/problems/level-order-traversal-of-binary-tree',
  description:
    'You are given the root of a binary tree. Return its level order traversal: a list of rows, one per level from the top, ' +
    'each row holding that level\'s values from left to right.',
  solutions: [bfs, dfs],
});
