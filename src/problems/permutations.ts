import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Permutations (NeetCode 150 · Backtracking)
 * n distinct numbers have n! orders.
 *
 * Two solutions:
 * - Insert into every position: each new number goes into every gap of every permutation so far
 * - Backtracking (a stack):     extend a partial permutation with each number it does not use yet
 *
 * Any order is accepted. Each solution's cases list the order that solution builds.
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

// ════════════════════════════ Solution 1: Insert into every position ════════════════════════════
const insert: SolutionSource = {
  name: 'Insert into every position',
  approach:
    'Start with one empty permutation. For each number, build a new list: take every permutation so far and insert the number ' +
    'into each of its gaps (before the first item, between items, after the last). k items have k + 1 gaps, so the list grows from k! to (k + 1)!.',
  complexity: { time: 'O(n · n!)', space: 'O(n · n!)' },
  functionName: 'permute',
  code: `function permute(nums) {
    let perms = [[]];
    for (const num of nums) {
        const next = [];
        for (const p of perms) {
            for (let i = 0; i <= p.length; i++) {
                next.push([...p.slice(0, i), num, ...p.slice(i)]);
            }
        }
        perms = next;
    }
    return perms;
}`,
  python: {
    functionName: 'permute',
    code: `def permute(nums: list[int]) -> list[list[int]]:
    perms = [[]]
    for num in nums:
        next_perms = []
        for p in perms:
            for i in range(len(p) + 1):
                next_perms.append(p[:i] + [num] + p[i:])
        perms = next_perms
    return perms`,
    lines: [1, 2, 3, 4, 5, 6, 7, 10, 12],
    vars: { next_perms: 'next' },
    watch: ['num', 'p', 'i'],
    iterationColumns: ['num', 'len(perms)'],
  },
  watch: ['num', 'p', 'i'],
  iterationColumns: ['num', 'perms.length'],
  cases: [
    { name: 'Example 1', args: [[1, 2, 3]], expected: [[3, 2, 1], [2, 3, 1], [2, 1, 3], [3, 1, 2], [1, 3, 2], [1, 2, 3]] },
    { name: 'Example 2', args: [[7]], expected: [[7]] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const p = v.p as Value[] | undefined;
    let gaps: ReturnType<typeof array> | undefined;
    let message: Visual['message'];
    // The gap loop ends with i = p.length + 1: no gap then.
    if (p && v.i !== undefined && (v.i as number) <= p.length) {
      gaps = array('p', p, `p (insert ${v.num} before index i)`);
      pointer(gaps, 'i', v.i as number, 'blue');
      if (ctx.line === 7) message = { text: `Insert ${v.num} at index ${v.i} of ${JSON.stringify(p)}`, tone: 'info' };
    }
    return visual(ctx, [listOfLists('perms', v.perms as Value[], 'perms'), gaps, listOfLists('next', v.next as Value[], 'next', ctx.line === 6 && ctx.loop?.index !== 0)], message);
  },
};

// ════════════════════════════ Solution 2: Backtracking (a stack) ════════════════════════════
const backtrack: SolutionSource = {
  name: 'Backtracking (a stack)',
  approach:
    'A stack holds partial permutations. Pop one. If it has all n numbers, record it. Otherwise push one longer copy for every number ' +
    'it does not contain yet. Pushing them in reverse order pops them in order, like recursion would.',
  complexity: { time: 'O(n² · n!)', space: 'O(n · n!)' },
  functionName: 'permute',
  code: `function permute(nums) {
    const res = [];
    const stack = [[]];
    while (stack.length > 0) {
        const perm = stack.pop();
        if (perm.length === nums.length) {
            res.push(perm);
            continue;
        }
        for (let i = nums.length - 1; i >= 0; i--) {
            if (!perm.includes(nums[i])) {
                stack.push([...perm, nums[i]]);
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'permute',
    code: `def permute(nums: list[int]) -> list[list[int]]:
    res = []
    stack = [[]]
    while stack:
        perm = stack.pop()
        if len(perm) == len(nums):
            res.append(perm)
            continue
        for num in reversed(nums):
            if num not in perm:
                stack.append(perm + [num])
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 16],
    // The numbers are all different, so a number gives its index.
    convert: (v) => (v.num === undefined ? v : { ...v, i: (v.nums as Value[]).indexOf(v.num) }),
    watch: ['perm', 'num'],
    iterationColumns: ['perm', 'len(stack)'],
  },
  watch: ['perm', 'i', 'nums[i]'],
  iterationColumns: ['perm', 'stack.length'],
  cases: [
    { name: 'Example 1', args: [[1, 2, 3]], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
    { name: 'Example 2', args: [[7]], expected: [[7]] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const nums = array('nums', v.nums as Value[]);
    const perm = v.perm as Value[] | undefined;
    if (perm) mark(nums, (v.nums as Value[]).map((x, k) => [k, perm.includes(x) ? 'done' : 'compare'] as [number, 'done' | 'compare']));
    pointer(nums, 'i', v.i as number | undefined, 'blue');
    if (v.i !== undefined) lift(nums, v.i as number);
    let message: Visual['message'];
    if (ctx.line === 11 && ctx.kind === 'test') {
      const x = (v.nums as Value[])[v.i as number];
      message = ctx.cond ? { text: `${x} is not used yet: extend with it`, tone: 'info' } : { text: `${x} is already used`, tone: 'warning' };
    }
    if (ctx.line === 7) message = { text: `${JSON.stringify(perm)} is complete`, tone: 'success' };
    return visual(ctx, [nums, perm ? array('perm', perm) : undefined, listOfLists('stack', v.stack as Value[], 'stack (top →)'), listOfLists('res', v.res as Value[], 'res', ctx.line === 8)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const permutations = defineProblem({
  id: 'permutations',
  title: 'Permutations',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/permutations',
  description: 'You are given an array nums of unique integers. Return all possible permutations of nums, in any order.',
  solutions: [insert, backtrack],
});
