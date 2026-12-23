import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { drawTree, nodeArray, tree, TREE_NODE } from './trees';

/*
 * Construct Binary Tree from Preorder and Inorder Traversal (NeetCode 150 · Trees)
 * preorder starts with the root. In inorder, the root splits the values: those left of it form the left subtree,
 * those right of it form the right subtree. Repeat for each subtree.
 *
 * Two solutions:
 * - Split by the root:     a stack of jobs "build the subtree for inorder[l..r]"; find each root with indexOf (O(n²))
 * - One pass with a stack: read preorder once; a stack of nodes still waiting for a right child (O(n))
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3, 4], [2, 1, 3, 4]], expected: tree([1, 2, 3, null, null, null, 4]) },
  { name: 'Example 2', args: [[1], [1]], expected: tree([1]) },
  { name: 'Both sides', args: [[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], expected: tree([3, 9, 20, null, null, 15, 7]) },
];

/** The two input arrays with pointers. */
function inputs(v: Record<string, Value>) {
  const pre = array('preorder', v.preorder as Value[]);
  const ino = array('inorder', v.inorder as Value[]);
  return { pre, ino };
}

// ════════════════════════════ Solution 1: Split by the root ════════════════════════════
const split: SolutionSource = {
  name: 'Split by the root',
  approach:
    'A job says: build the subtree made of inorder[l..r], and hang it on parent at side. Jobs run in pre-order (left job on top), ' +
    'so the next unused value of preorder (index p) is always the root of the current job. Find it in inorder at mid: ' +
    'inorder[l..mid - 1] is its left subtree, inorder[mid + 1..r] its right subtree. indexOf costs O(n) per node.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'buildTree',
  code: `function buildTree(preorder, inorder) {
    const dummy = new TreeNode(0);
    const jobs = [[dummy, 'left', 0, inorder.length - 1]];
    let p = 0;
    while (jobs.length > 0) {
        const [parent, side, l, r] = jobs.pop();
        if (l > r) {
            continue;
        }
        const node = new TreeNode(preorder[p]);
        p++;
        parent[side] = node;
        const mid = inorder.indexOf(node.val);
        jobs.push([node, 'right', mid + 1, r]);
        jobs.push([node, 'left', l, mid - 1]);
    }
    return dummy.left;
}${TREE_NODE}`,
  python: {
    functionName: 'build_tree',
    code: `def build_tree(preorder: list[int], inorder: list[int]) -> TreeNode | None:
    dummy = TreeNode(0)
    jobs = [(dummy, "left", 0, len(inorder) - 1)]
    p = 0
    while jobs:
        parent, side, l, r = jobs.pop()
        if l > r:
            continue
        node = TreeNode(preorder[p])
        p += 1
        setattr(parent, side, node)
        mid = inorder.index(node.val)
        jobs.append((node, "right", mid + 1, r))
        jobs.append((node, "left", l, mid - 1))
    return dummy.left`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17],
    watch: ['p', 'l', 'r', 'mid'],
    iterationColumns: ['l', 'r', 'p'],
    approach:
      'A job says: build the subtree made of inorder[l..r], and hang it on parent at side. Jobs run in pre-order (left job on top), ' +
      'so the next unused value of preorder (index p) is always the root of the current job. Find it in inorder at mid: ' +
      'inorder[l..mid - 1] is its left subtree, inorder[mid + 1..r] its right subtree. inorder.index() costs O(n) per node. ' +
      'side is the text "left" or "right", so setattr(parent, side, node) sets the right attribute.',
  },
  watch: ['p', 'l', 'r', 'mid'],
  iterationColumns: ['l', 'r', 'p'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const { pre, ino } = inputs(v);
    const p = v.p as number | undefined;
    if (p !== undefined) {
      mark(pre, range(0, p, 'done'));
      pointer(pre, 'p', p, 'blue');
    }
    const l = v.l as number | undefined;
    const r = v.r as number | undefined;
    if (l !== undefined && r !== undefined && l <= r) {
      mark(ino, range(l, r + 1, 'compare'));
      pointer(ino, 'l', l, 'green');
      pointer(ino, 'r', r, 'orange');
    }
    let message: Visual['message'];
    if (v.mid !== undefined && ctx.line >= 14) {
      mark(ino, [[v.mid as number, 'match']]);
      lift(ino, v.mid as number);
      pointer(ino, 'mid', v.mid as number, 'purple');
      message = { text: `Root ${(v.node as Record<string, Value>).val} splits inorder at index ${v.mid}`, tone: 'info' };
    }
    const dummy = v.dummy as Record<string, Value> | undefined;
    const t = drawTree('built', 'the tree so far', dummy?.left);
    t.paint(v.node, 'active').point('node', v.node, 'blue');
    t.point('parent', v.parent, 'purple');
    const jobs = ((v.jobs as Value[][] | undefined) ?? []).map((j) => `${j[1]} ${j[2]}..${j[3]}`);
    return visual(ctx, [t.g, pre, ino, array('jobs-list', jobs, 'jobs (top →): side l..r')], message);
  },
};

// ════════════════════════════ Solution 2: One pass with a stack ════════════════════════════
const onePass: SolutionSource = {
  name: 'One pass with a stack',
  approach:
    'Read preorder from left to right. Each new node is either the left child of the node on top of the stack, ' +
    'or the right child of some node on the stack. Which one? inorder[j] is the next node whose left side is complete. ' +
    'While the top of the stack equals inorder[j], that node is finished on the left: pop it and move j. ' +
    'The last node popped gets the new node as its right child. If nothing was popped, the new node is the top\'s left child.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'buildTree',
  code: `function buildTree(preorder, inorder) {
    const root = new TreeNode(preorder[0]);
    const stack = [root];
    let j = 0;
    for (let i = 1; i < preorder.length; i++) {
        const node = new TreeNode(preorder[i]);
        let parent = null;
        while (stack.length > 0 && stack[stack.length - 1].val === inorder[j]) {
            parent = stack.pop();
            j++;
        }
        if (parent !== null) {
            parent.right = node;
        } else {
            stack[stack.length - 1].left = node;
        }
        stack.push(node);
    }
    return root;
}${TREE_NODE}`,
  python: {
    functionName: 'build_tree',
    code: `def build_tree(preorder: list[int], inorder: list[int]) -> TreeNode | None:
    root = TreeNode(preorder[0])
    stack = [root]
    j = 0
    for i in range(1, len(preorder)):
        node = TreeNode(preorder[i])
        parent = None
        while stack and stack[-1].val == inorder[j]:
            parent = stack.pop()
            j += 1
        if parent:
            parent.right = node
        else:
            stack[-1].left = node
        stack.append(node)
    return root`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 17, 19],
    watch: ['i', 'j', 'parent', 'len(stack)'],
    iterationColumns: ['i', 'j'],
  },
  watch: ['i', 'j', 'parent', 'stack.length'],
  iterationColumns: ['i', 'j'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const { pre, ino } = inputs(v);
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    if (i !== undefined) {
      mark(pre, range(0, i, 'done'));
      pointer(pre, 'i', i, 'blue');
    }
    if (j !== undefined) {
      mark(ino, range(0, j, 'done'));
      pointer(ino, 'j', j, 'orange');
    }
    const t = drawTree('built', 'the tree so far (yellow: on the stack)', v.root);
    for (const n of (v.stack as Value[] | undefined) ?? []) t.paint(n, 'compare');
    t.point('parent', v.parent, 'purple');
    t.paint(v.node, 'active').point('node', v.node, 'blue');
    let message: Visual['message'];
    const node = v.node as Record<string, Value> | undefined;
    const parent = v.parent as Record<string, Value> | null | undefined;
    if (node && ctx.line === 13) message = { text: `${node.val} is the right child of ${parent?.val}`, tone: 'success' };
    if (node && ctx.line === 15) {
      const stack = v.stack as Record<string, Value>[];
      message = { text: `${node.val} is the left child of ${stack[stack.length - 1].val}`, tone: 'success' };
    }
    return visual(ctx, [t.g, pre, ino, nodeArray('stack', v.stack as Value[] | undefined, 'stack (top →)')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const constructBinaryTreeFromPreorderAndInorderTraversal = defineProblem({
  id: 'construct-binary-tree-from-preorder-and-inorder-traversal',
  title: 'Construct Binary Tree from Preorder and Inorder Traversal',
  difficulty: 'Medium',
  category: 'Trees',
  url: 'https://neetcode.io/problems/binary-tree-from-preorder-and-inorder-traversal',
  description:
    'You are given two integer arrays, preorder and inorder, with unique values. They are the pre-order and in-order traversals of the same binary tree. ' +
    'Build that tree and return its root. The tree has at least one node.',
  solutions: [split, onePass],
});
