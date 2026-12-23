import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, visual } from './draw';
import { drawTree, tree } from './trees';

/*
 * Lowest Common Ancestor of a Binary Search Tree (NeetCode 150 · Trees)
 * The lowest common ancestor (LCA) of p and q is the deepest node that has both p and q under it
 * (a node counts as under itself). Here p and q are given as values, and the answer is the LCA's value.
 *
 * Two solutions:
 * - Compare root paths: write down the path from the root to p and to q; the last node they share is the LCA
 * - Walk down once:     in a BST, if p and q are both smaller, the LCA is on the left; both bigger, on the right;
 *                       otherwise they split here, so this node is the LCA
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const ROOT = [5, 3, 8, 1, 4, 7, 9, null, 2];
const CASES = [
  { name: 'Example 1', args: [tree(ROOT), 3, 8], expected: 5 },
  { name: 'Example 2', args: [tree(ROOT), 3, 4], expected: 3 },
  { name: 'Both on the left', args: [tree(ROOT), 2, 4], expected: 3 },
];

/** Paints p and q green and adds their tags. */
function targets(t: ReturnType<typeof drawTree>, p: Value, q: Value) {
  for (const n of t.nodes) {
    if (n.val === p) t.paint(n, 'match').point('p', n, 'green');
    if (n.val === q) t.paint(n, 'match').point('q', n, 'pink');
  }
}

// ════════════════════════════ Solution 1: Compare root paths ════════════════════════════
const paths: SolutionSource = {
  name: 'Compare root paths',
  approach:
    'Walk from the root to p, using the BST order to pick a side, and save each node on the way. Do the same for q. ' +
    'Both paths start at the root and stay together down to the LCA, then split. So go along both paths while they hold the same node; ' +
    'the last shared node is the answer. This uses O(h) extra space for the paths.',
  complexity: { time: 'O(h), h = the height', space: 'O(h) for the paths' },
  functionName: 'lowestCommonAncestor',
  code: `function lowestCommonAncestor(root, p, q) {
    const pathP = [];
    const pathQ = [];
    for (const [target, path] of [[p, pathP], [q, pathQ]]) {
        let node = root;
        while (node !== null) {
            path.push(node.val);
            if (target === node.val) {
                break;
            }
            node = target < node.val ? node.left : node.right;
        }
    }
    let i = 0;
    while (i + 1 < pathP.length && i + 1 < pathQ.length && pathP[i + 1] === pathQ[i + 1]) {
        i++;
    }
    return pathP[i];
}`,
  python: {
    functionName: 'lowest_common_ancestor',
    code: `def lowest_common_ancestor(root: TreeNode, p: int, q: int) -> int:
    path_p = []
    path_q = []
    for target, path in ((p, path_p), (q, path_q)):
        node = root
        while node:
            path.append(node.val)
            if target == node.val:
                break
            node = node.left if target < node.val else node.right
    i = 0
    while i + 1 < min(len(path_p), len(path_q)) and path_p[i + 1] == path_q[i + 1]:
        i += 1
    return path_p[i]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 14, 15, 16, 18],
    vars: { path_p: 'pathP', path_q: 'pathQ' },
    watch: ['target', 'node', 'i'],
    iterationColumns: ['target', 'path'],
  },
  watch: ['target', 'node', 'i'],
  iterationColumns: ['target', 'path'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (green: p and q)', v.root);
    targets(t, v.p, v.q);
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const pathP = (v.pathP as Value[] | undefined) ?? [];
    const pathQ = (v.pathQ as Value[] | undefined) ?? [];
    const a = array('pathP', pathP, 'pathP (root → p)');
    const b = array('pathQ', pathQ, 'pathQ (root → q)');
    let message: Visual['message'];
    if (v.i !== undefined) {
      const i = v.i as number;
      a.pointers = [{ name: 'i', index: i, color: 'blue' }];
      b.pointers = [{ name: 'i', index: i, color: 'blue' }];
      a.cells = pathP.slice(0, i + 1).map((_, k) => ({ index: k, state: 'match' }));
      b.cells = pathQ.slice(0, i + 1).map((_, k) => ({ index: k, state: 'match' }));
      for (const n of t.nodes) if (n.val === pathP[i]) t.point('i', n, 'blue');
      if (ctx.line === 18) message = { text: `The paths split after ${pathP[i]}: it is the LCA`, tone: 'success' };
    }
    return visual(ctx, [t.g, v.pathP ? a : undefined, v.pathQ ? b : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Walk down once ════════════════════════════
const walk: SolutionSource = {
  name: 'Walk down once',
  approach:
    'Start at the root. If p and q are both smaller than the node, both are in the left subtree, so the LCA is there too: go left. ' +
    'If both are bigger, go right. Otherwise p and q are on different sides (or one of them is this node): this node is the LCA.',
  complexity: { time: 'O(h), h = the height', space: 'O(1)' },
  functionName: 'lowestCommonAncestor',
  code: `function lowestCommonAncestor(root, p, q) {
    let node = root;
    while (node !== null) {
        if (p < node.val && q < node.val) {
            node = node.left;
        } else if (p > node.val && q > node.val) {
            node = node.right;
        } else {
            return node.val;
        }
    }
    return null;
}`,
  python: {
    functionName: 'lowest_common_ancestor',
    code: `def lowest_common_ancestor(root: TreeNode, p: int, q: int) -> int | None:
    node = root
    while node:
        if p < node.val and q < node.val:
            node = node.left
        elif p > node.val and q > node.val:
            node = node.right
        else:
            return node.val
    return None`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12],
    watch: ['node', 'p', 'q'],
    iterationColumns: ['node.val'],
  },
  watch: ['node', 'p', 'q'],
  iterationColumns: ['node.val'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root (green: p and q)', v.root);
    targets(t, v.p, v.q);
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    const node = v.node as Record<string, Value> | undefined;
    let message: Visual['message'];
    if (node && ctx.line === 4 && ctx.kind === 'test' && ctx.cond) message = { text: `${v.p} and ${v.q} are both < ${node.val}: go left`, tone: 'info' };
    if (node && ctx.line === 6 && ctx.kind === 'test' && ctx.cond) message = { text: `${v.p} and ${v.q} are both > ${node.val}: go right`, tone: 'info' };
    if (node && ctx.line === 9) {
      t.point('LCA', node, 'purple');
      message = { text: `${v.p} and ${v.q} split at ${node.val}: it is the LCA`, tone: 'success' };
    }
    return visual(ctx, [t.g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const lowestCommonAncestorOfABinarySearchTree = defineProblem({
  id: 'lowest-common-ancestor-of-a-binary-search-tree',
  title: 'Lowest Common Ancestor of a Binary Search Tree',
  difficulty: 'Medium',
  category: 'Trees',
  url: 'https://neetcode.io/problems/lowest-common-ancestor-in-binary-search-tree',
  description:
    'You are given a binary search tree (BST) with unique values, and two values p and q that are in the tree. ' +
    'Return the lowest common ancestor of p and q: the deepest node that has both p and q under it. A node counts as under itself. ' +
    '(LeetCode passes p and q as nodes; here they are values, and the answer is the ancestor\'s value.)',
  solutions: [paths, walk],
});
