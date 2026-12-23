import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, visual } from './draw';
import { drawTree, tree } from './trees';

/*
 * Same Tree (NeetCode 150 · Trees)
 * Two trees are the same when they have the same shape and the same values. Walk both trees together,
 * one pair of nodes at a time, and compare each pair.
 *
 * Two solutions:
 * - Stack of pairs: depth first
 * - Queue of pairs: breadth first, level by level
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3]), tree([1, 2, 3])], expected: true },
  { name: 'Example 2', args: [tree([4, 7]), tree([4, null, 7])], expected: false },
  { name: 'Example 3', args: [tree([1, 2, 3]), tree([1, 3, 2])], expected: false },
];

const val = (n: Value) => (n === null ? 'empty' : String((n as Record<string, Value>).val));

/** Both trees, the pair being compared, and the waiting pairs. */
function draw(ctx: StepContext, list: string, label: string, testLine: number): Visual {
  const v = ctx.vars;
  const tp = drawTree('p', 'p', v.p);
  const tq = drawTree('q', 'q', v.q);
  const pairs = (v[list] as Value[][] | undefined) ?? [];
  for (const [a, b] of pairs) {
    tp.paint(a, 'compare');
    tq.paint(b, 'compare');
  }
  tp.paint(v.a, 'active').point('a', v.a, 'blue');
  tq.paint(v.b, 'active').point('b', v.b, 'orange');
  let message: Visual['message'];
  if (ctx.line === testLine && ctx.kind === 'test' && ctx.cond) {
    tp.paint(v.a, 'mismatch');
    tq.paint(v.b, 'mismatch');
    message = { text: `${val(v.a as Value)} and ${val(v.b as Value)} differ`, tone: 'danger' };
  }
  const waiting = { ...array(`${list}-pairs`, pairs.map(([a, b]) => `${val(a)}·${val(b)}`), label) };
  return visual(ctx, [tp.g, tq.g, waiting], message);
}

// ════════════════════════════ Solution 1: Stack of pairs ════════════════════════════
const stackPairs: SolutionSource = {
  name: 'Stack of pairs',
  approach:
    'Start with the pair [p, q] on a stack. Pop a pair. If both are null, this branch matches. If only one is null, ' +
    'or the values differ, the trees are not the same. Otherwise push the pair of left children and the pair of right children.',
  complexity: { time: 'O(n)', space: 'O(h), h = the height' },
  functionName: 'isSameTree',
  code: `function isSameTree(p, q) {
    const stack = [[p, q]];
    while (stack.length > 0) {
        const [a, b] = stack.pop();
        if (a === null && b === null) {
            continue;
        }
        if (a === null || b === null || a.val !== b.val) {
            return false;
        }
        stack.push([a.left, b.left]);
        stack.push([a.right, b.right]);
    }
    return true;
}`,
  python: {
    functionName: 'is_same_tree',
    code: `def is_same_tree(p: TreeNode | None, q: TreeNode | None) -> bool:
    stack = [(p, q)]
    while stack:
        a, b = stack.pop()
        if a is None and b is None:
            continue
        if a is None or b is None or a.val != b.val:
            return False
        stack.append((a.left, b.left))
        stack.append((a.right, b.right))
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 14],
    watch: ['a', 'b', 'len(stack)'],
    iterationColumns: ['a and a.val', 'b and b.val'],
    approach:
      'Start with the pair (p, q) on a stack. Pop a pair. If both are None, this branch matches. If only one is None, ' +
      'or the values differ, the trees are not the same. Otherwise push the pair of left children and the pair of right children.',
  },
  watch: ['a', 'b', 'stack.length'],
  iterationColumns: ['a && a.val', 'b && b.val'],
  cases: CASES,
  visualize(ctx) {
    return draw(ctx, 'stack', 'stack of pairs p·q (top →)', 8);
  },
};

// ════════════════════════════ Solution 2: Queue of pairs ════════════════════════════
const queuePairs: SolutionSource = {
  name: 'Queue of pairs',
  approach:
    'The same checks, but the pairs wait in a queue. The trees are compared level by level, from the top down.',
  complexity: { time: 'O(n)', space: 'O(w), w = the widest level' },
  functionName: 'isSameTree',
  code: `function isSameTree(p, q) {
    const queue = [[p, q]];
    while (queue.length > 0) {
        const [a, b] = queue.shift();
        if (a === null && b === null) {
            continue;
        }
        if (a === null || b === null || a.val !== b.val) {
            return false;
        }
        queue.push([a.left, b.left]);
        queue.push([a.right, b.right]);
    }
    return true;
}`,
  python: {
    functionName: 'is_same_tree',
    code: `from collections import deque


def is_same_tree(p: TreeNode | None, q: TreeNode | None) -> bool:
    queue = deque([(p, q)])
    while queue:
        a, b = queue.popleft()
        if a is None and b is None:
            continue
        if a is None or b is None or a.val != b.val:
            return False
        queue.append((a.left, b.left))
        queue.append((a.right, b.right))
    return True`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 14],
    watch: ['a', 'b', 'len(queue)'],
    iterationColumns: ['a and a.val', 'b and b.val'],
  },
  watch: ['a', 'b', 'queue.length'],
  iterationColumns: ['a && a.val', 'b && b.val'],
  cases: CASES,
  visualize(ctx) {
    return draw(ctx, 'queue', 'queue of pairs p·q (front →)', 8);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const sameTree = defineProblem({
  id: 'same-tree',
  title: 'Same Tree',
  difficulty: 'Easy',
  category: 'Trees',
  url: 'https://neetcode.io/problems/same-binary-tree',
  description:
    'You are given the roots of two binary trees, p and q. Return true if they are the same: the same shape, with the same value at every node.',
  solutions: [stackPairs, queuePairs],
});
