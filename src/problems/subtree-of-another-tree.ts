import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { drawTree, nodeArray, tree } from './trees';

/*
 * Subtree of Another Tree (NeetCode 150 · Trees)
 * subRoot is a subtree of root when some node of root, with everything under it, is the same tree as subRoot.
 *
 * Two solutions:
 * - Compare at every node: walk root, and at each node check "same tree?" with a helper (O(n · m))
 * - Serialize and match:   write both trees as pre-order token lists (with # for null); then look for
 *                          subRoot's list inside root's list
 *
 * The app steps one function and not recursive calls: the helpers run inside one step.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3, 4, 5]), tree([2, 4, 5])], expected: true },
  { name: 'Example 2', args: [tree([1, 2, 3, 4, 5, null, null, 6]), tree([2, 4, 5])], expected: false },
];

// ════════════════════════════ Solution 1: Compare at every node ════════════════════════════
const everyNode: SolutionSource = {
  name: 'Compare at every node',
  approach:
    'Visit every node of root with a stack. At each node, check with a helper whether the tree under it is the same as subRoot. ' +
    'The first match answers true. The check can take O(m) at each of the n nodes, so this is O(n · m).',
  complexity: { time: 'O(n · m)', space: 'O(h), h = the height' },
  functionName: 'isSubtree',
  code: `function isSubtree(root, subRoot) {
    const stack = root === null ? [] : [root];
    while (stack.length > 0) {
        const node = stack.pop();
        if (sameTree(node, subRoot)) {
            return true;
        }
        if (node.left !== null) {
            stack.push(node.left);
        }
        if (node.right !== null) {
            stack.push(node.right);
        }
    }
    return false;
}

// True when trees a and b have the same shape and values.
function sameTree(a, b) {
    if (a === null || b === null) {
        return a === b;
    }
    return a.val === b.val && sameTree(a.left, b.left) && sameTree(a.right, b.right);
}`,
  python: {
    functionName: 'is_subtree',
    code: `def is_subtree(root: TreeNode | None, sub_root: TreeNode | None) -> bool:
    stack = [root] if root else []
    while stack:
        node = stack.pop()
        if same_tree(node, sub_root):
            return True
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    return False


# True when trees a and b have the same shape and values.
def same_tree(a: TreeNode | None, b: TreeNode | None) -> bool:
    if a is None or b is None:
        return a is b
    return a.val == b.val and same_tree(a.left, b.left) and same_tree(a.right, b.right)`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 15, 0, 0, 0, 0, 0, 0, 0],
    vars: { sub_root: 'subRoot' },
    watch: ['node', 'len(stack)'],
    iterationColumns: ['node.val', 'len(stack)'],
  },
  watch: ['node', 'stack.length'],
  iterationColumns: ['node.val', 'stack.length'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const t = drawTree('root', 'root', v.root);
    for (const n of (v.stack as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.paint(v.node, 'active');
    t.point('node', v.node, 'blue');
    let message: Visual['message'];
    const node = v.node as Record<string, Value> | undefined;
    if (ctx.line === 5 && ctx.kind === 'test') {
      message = ctx.cond
        ? { text: `The tree under ${node?.val} is the same as subRoot`, tone: 'success' }
        : { text: `The tree under ${node?.val} is not the same as subRoot`, tone: 'info' };
      if (ctx.cond) t.paint(v.node, 'match');
    }
    const s = drawTree('subRoot', 'subRoot', v.subRoot);
    return visual(ctx, [t.g, s.g, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)')], message);
  },
};

// ════════════════════════════ Solution 2: Serialize and match ════════════════════════════
const serialized: SolutionSource = {
  name: 'Serialize and match',
  approach:
    'Write each tree as its pre-order list of values, with "#" for every missing child. The "#" marks keep the shape, ' +
    'so two trees are the same exactly when their lists are the same. Then subRoot is a subtree exactly when its list appears ' +
    'as a run inside root\'s list. This window check is O(n · m); a string search such as KMP brings the search to O(n + m). Building the lists costs more on a deep tree, because every call copies the lists of its children.',
  complexity: { time: 'O(n · m) for the search, plus O((n + m) · h) to build the lists, h = the greater height', space: 'O(n + m)' },
  functionName: 'isSubtree',
  code: `function isSubtree(root, subRoot) {
    const text = serialize(root);
    const pattern = serialize(subRoot);
    for (let i = 0; i + pattern.length <= text.length; i++) {
        let k = 0;
        while (k < pattern.length && text[i + k] === pattern[k]) {
            k++;
        }
        if (k === pattern.length) {
            return true;
        }
    }
    return false;
}

// The tree in pre-order, with "#" for each missing child.
function serialize(node) {
    if (node === null) {
        return ['#'];
    }
    return [String(node.val), ...serialize(node.left), ...serialize(node.right)];
}`,
  python: {
    functionName: 'is_subtree',
    code: `def is_subtree(root: TreeNode | None, sub_root: TreeNode | None) -> bool:
    text = serialize(root)
    pattern = serialize(sub_root)
    for i in range(len(text) - len(pattern) + 1):
        k = 0
        while k < len(pattern) and text[i + k] == pattern[k]:
            k += 1
        if k == len(pattern):
            return True
    return False


# The tree in pre-order, with "#" for each missing child.
def serialize(node: TreeNode | None) -> list[str]:
    if node is None:
        return ["#"]
    return [str(node.val), *serialize(node.left), *serialize(node.right)]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 13, 0, 0, 0, 0, 0, 0, 0],
    vars: { sub_root: 'subRoot' },
    watch: ['i', 'k', 'text[i + k] if i + k < len(text) else None', 'pattern[k] if k < len(pattern) else None'],
    iterationColumns: ['i', 'k'],
  },
  watch: ['i', 'k', 'text[i + k]', 'pattern[k]'],
  iterationColumns: ['i', 'k'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const text = v.text as string[] | undefined;
    const pattern = v.pattern as string[] | undefined;
    const i = v.i as number | undefined;
    const k = v.k as number | undefined;
    const a = text ? array('text', text, 'text = serialize(root)') : undefined;
    const b = pattern ? array('pattern', pattern, 'pattern = serialize(subRoot)') : undefined;
    let message: Visual['message'];
    if (a && b && i !== undefined) {
      pointer(a, 'i', i, 'blue');
      const kk = k ?? 0;
      mark(a, range(i, i + kk, 'match'));
      mark(b, range(0, kk, 'match'));
      if (ctx.line === 6 && ctx.kind === 'loop' && k !== undefined && k < pattern!.length) {
        mark(a, [[i + k, ctx.cond ? 'compare' : 'mismatch']]);
        mark(b, [[k, ctx.cond ? 'compare' : 'mismatch']]);
        lift(a, i + k);
        lift(b, k);
      }
      if (ctx.line === 10) message = { text: `pattern appears at index ${i}`, tone: 'success' };
    }
    const t = drawTree('root', 'root', v.root);
    const s = drawTree('subRoot', 'subRoot', v.subRoot);
    return visual(ctx, [t.g, s.g, a, b], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const subtreeOfAnotherTree = defineProblem({
  id: 'subtree-of-another-tree',
  title: 'Subtree of Another Tree',
  difficulty: 'Easy',
  category: 'Trees',
  url: 'https://neetcode.io/problems/subtree-of-a-binary-tree',
  description:
    'You are given the roots of two binary trees, root and subRoot. Return true if root has a subtree with the same shape and values as subRoot. ' +
    'A subtree is a node together with all the nodes under it.',
  solutions: [everyNode, serialized],
});
