import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Binary Tree Maximum Path Sum (NeetCode 150 · Trees)
 * A path goes up from one node to a highest node, then down to another node. At its highest node it adds
 * the best downward path on the left (or 0, if that only loses), the node, and the best downward path on the right (or 0).
 *
 * Two solutions:
 * - Gains at every node:  visit each node and compute both downward gains with a helper (O(n²))
 * - One post-order pass:  compute each node's downward gain once, children first (O(n))
 *
 * The app steps one function and not recursive calls: the helper gain() runs inside one step.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3])], expected: 6 },
  { name: 'Example 2', args: [tree([-15, 10, 20, null, null, 15, 5, -5])], expected: 40 },
  { name: 'Only negatives', args: [tree([-3, -1, -2])], expected: -1 },
];

const sumText = (v: Record<string, Value>) => {
  const node = v.node as Record<string, Value>;
  return `${v.left} + ${node.val} + ${v.right} = ${(v.left as number) + (node.val as number) + (v.right as number)}`;
};

// ════════════════════════════ Solution 1: Gains at every node ════════════════════════════
const brute: SolutionSource = {
  name: 'Gains at every node',
  approach:
    'gain(node) is the best sum of a path that starts at node and goes down (never below 0 for a child: a negative branch is left out). ' +
    'Visit every node. The best path whose highest node is this node is left gain + node.val + right gain. Keep the best. ' +
    'The helper walks the whole subtree each time, so this is O(n²).',
  complexity: { time: 'O(n²)', space: 'O(h), h = the height' },
  functionName: 'maxPathSum',
  code: `function maxPathSum(root) {
    let best = -Infinity;
    const stack = [root];
    while (stack.length > 0) {
        const node = stack.pop();
        const left = Math.max(gain(node.left), 0);
        const right = Math.max(gain(node.right), 0);
        best = Math.max(best, left + node.val + right);
        if (node.left !== null) {
            stack.push(node.left);
        }
        if (node.right !== null) {
            stack.push(node.right);
        }
    }
    return best;
}

// The best sum of a path that starts at node and goes down.
function gain(node) {
    if (node === null) {
        return 0;
    }
    return node.val + Math.max(gain(node.left), gain(node.right), 0);
}`,
  python: {
    functionName: 'max_path_sum',
    code: `def max_path_sum(root: TreeNode) -> int:
    best = float("-inf")
    stack = [root]
    while stack:
        node = stack.pop()
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        best = max(best, left + node.val + right)
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return best


# The best sum of a path that starts at node and goes down.
def gain(node: TreeNode | None) -> int:
    if node is None:
        return 0
    return node.val + max(gain(node.left), gain(node.right), 0)`,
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
    let message: Visual['message'];
    if (ctx.line === 8) message = { text: `Best path with its top at ${(v.node as Record<string, Value>).val}: ${sumText(v)}`, tone: 'info' };
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)')], message);
  },
};

// ════════════════════════════ Solution 2: One post-order pass ════════════════════════════
const postorder: SolutionSource = {
  name: 'One post-order pass',
  approach:
    'Handle children before their parent, with a stack of [node, childrenDone] pairs. When a node comes back with its children done, ' +
    'their downward gains are in the map (a missing child counts as 0; a negative gain is cut to 0). ' +
    'Update best with left + node.val + right, then store the node\'s own gain: node.val + the bigger side. Each gain is computed once.',
  complexity: { time: 'O(n)', space: 'O(n) for the map' },
  functionName: 'maxPathSum',
  code: `function maxPathSum(root) {
    const gain = new Map();
    let best = -Infinity;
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
        const left = Math.max(gain.get(node.left) ?? 0, 0);
        const right = Math.max(gain.get(node.right) ?? 0, 0);
        best = Math.max(best, left + node.val + right);
        gain.set(node, node.val + Math.max(left, right));
    }
    return best;
}`,
  python: {
    functionName: 'max_path_sum',
    code: `def max_path_sum(root: TreeNode) -> int:
    gain = {}
    best = float("-inf")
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
        left = max(gain.get(node.left, 0), 0)
        right = max(gain.get(node.right, 0), 0)
        best = max(best, left + node.val + right)
        gain[node] = node.val + max(left, right)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 21],
    vars: { children_done: 'childrenDone' },
    watch: ['node', 'left', 'right', 'best'],
    iterationColumns: ['node and node.val', 'children_done', 'best'],
    approach:
      'Handle children before their parent, with a stack of (node, children_done) pairs. When a node comes back with its children done, ' +
      'their downward gains are in the dict. gain.get(child, 0) gives 0 for a missing child, and max(..., 0) cuts a negative gain to 0. ' +
      'Update best with left + node.val + right. Then store the node\'s own gain: node.val + the bigger side. Each gain is computed once.',
    complexity: { time: 'O(n)', space: 'O(n) for the dict' },
  },
  watch: ['node', 'left', 'right', 'best'],
  iterationColumns: ['node && node.val', 'childrenDone', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (green: gain known)', v.root);
    (v.gain as Map<Value, Value> | undefined)?.forEach((g, n) => {
      t.paint(n, 'match');
      t.note(n, `gain ${g}`);
    });
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    if (ctx.line === 18) message = { text: `Best path with its top at ${(v.node as Record<string, Value>).val}: ${sumText(v)}`, tone: 'info' };
    return visual(ctx, [t.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →), children done? below')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const binaryTreeMaximumPathSum = defineProblem({
  id: 'binary-tree-maximum-path-sum',
  title: 'Binary Tree Maximum Path Sum',
  difficulty: 'Hard',
  category: 'Trees',
  url: 'https://neetcode.io/problems/binary-tree-maximum-path-sum',
  description:
    'You are given the root of a non-empty binary tree. A path is a sequence of nodes where each pair of neighbors is connected by an edge, ' +
    'and no node appears twice. Return the maximum sum of the values on any non-empty path.',
  solutions: [brute, postorder],
});
