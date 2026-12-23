import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, searchRange, visual } from './draw';

/*
 * Binary Search (NeetCode 150 · Binary Search)
 * Two solutions:
 * - Linear scan:   check every index (O(n))
 * - Binary search: look at the middle of l..r, and drop the half that cannot hold the target (O(log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[-1, 0, 2, 4, 6, 8], 4], expected: 3 },
  { name: 'Example 2', args: [[-1, 0, 2, 4, 6, 8], 3], expected: -1 },
  { name: 'One element', args: [[5], 5], expected: 0 },
];

// ════════════════════════════ Solution 1: Linear scan ════════════════════════════
const linear: SolutionSource = {
  name: 'Linear scan',
  approach: 'Check every index from the left until nums[i] is the target. It ignores that the array is sorted, so it is O(n).',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'search',
  code: `function search(nums, target) {
    for (let i = 0; i < nums.length; i++) {
        if (nums[i] === target) {
            return i;
        }
    }
    return -1;
}`,
  python: {
    functionName: 'search',
    approach: 'Check every number from the left until one is the target. enumerate gives the index and the number together. It ignores that the array is sorted, so it is O(n).',
    code: `def search(nums: list[int], target: int) -> int:
    for i, num in enumerate(nums):
        if num == target:
            return i
    return -1`,
    lines: [1, 2, 3, 4, 7],
    watch: ['num', 'target'],
    iterationColumns: ['i', 'num'],
  },
  watch: ['nums[i]', 'target'],
  iterationColumns: ['i', 'nums[i]'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const i = ctx.vars.i as number | undefined;
    const a = array('nums', nums);
    pointer(a, 'i', i, 'blue');
    if (i !== undefined && i < nums.length) {
      mark(a, [...range(0, i, 'done'), [i, ctx.line === 4 ? 'match' : 'compare']]);
      lift(a, i);
    }
    return visual(ctx, [a]);
  },
};

// ════════════════════════════ Solution 2: Binary search ════════════════════════════
const binary: SolutionSource = {
  name: 'Binary search',
  approach:
    'The target can only be in nums[l..r]. Look at the middle, m. If nums[m] is the target, done. ' +
    'If nums[m] is smaller, the target must be to the right, so l = m + 1. If it is bigger, r = m - 1. ' +
    'Each step halves the range, so it takes O(log n) steps. When l passes r, the target is not there.',
  complexity: { time: 'O(log n)', space: 'O(1)' },
  functionName: 'search',
  code: `function search(nums, target) {
    let l = 0;
    let r = nums.length - 1;
    while (l <= r) {
        const m = Math.floor((l + r) / 2);
        if (nums[m] === target) {
            return m;
        }
        if (nums[m] < target) {
            l = m + 1;
        } else {
            r = m - 1;
        }
    }
    return -1;
}`,
  python: {
    functionName: 'search',
    code: `def search(nums: list[int], target: int) -> int:
    l = 0
    r = len(nums) - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    return -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 15],
    watch: ['nums[m]', 'target', 'l', 'r'],
    iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  },
  watch: ['nums[m]', 'target', 'l', 'r'],
  iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const m = ctx.line >= 6 && ctx.line <= 12 ? (ctx.vars.m as number | undefined) : undefined;
    const a = searchRange(array('nums', nums), ctx.vars.l as number | undefined, ctx.vars.r as number | undefined, m);
    let message: Visual['message'];
    if (m !== undefined && ctx.kind === 'test') {
      const t = ctx.vars.target as number;
      if (ctx.line === 6) message = nums[m] === t ? { text: `nums[${m}] = ${t}: found`, tone: 'success' } : { text: `nums[${m}] = ${nums[m]} ≠ ${t}`, tone: 'info' };
      if (ctx.line === 9) message = { text: ctx.cond ? `${nums[m]} < ${t}: go right` : `${nums[m]} > ${t}: go left`, tone: 'info' };
      if (ctx.line === 6 && ctx.cond) mark(a, [[m, 'match']]);
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const binarySearch = defineProblem({
  id: 'binary-search',
  title: 'Binary Search',
  difficulty: 'Easy',
  category: 'Binary Search',
  url: 'https://neetcode.io/problems/binary-search',
  description:
    'You are given an array of distinct integers nums, sorted in ascending order, and an integer target. ' +
    'Implement a function to search for target within nums. If it exists, return its index, otherwise return -1. ' +
    'Your solution must run in O(log n) time.',
  solutions: [linear, binary],
});
