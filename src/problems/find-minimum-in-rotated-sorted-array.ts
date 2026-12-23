import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, searchRange, visual } from './draw';

/*
 * Find Minimum in Rotated Sorted Array (NeetCode 150 · Binary Search)
 * A sorted array was rotated, e.g. [1,2,3,4,5,6] → [3,4,5,6,1,2]. The minimum is where the rotation starts. Two solutions:
 * - Linear scan:   look at every number (O(n))
 * - Binary search: compare nums[m] with nums[r] to tell which half holds the drop (O(log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[3, 4, 5, 6, 1, 2]], expected: 1 },
  { name: 'Example 2', args: [[4, 5, 0, 1, 2, 3]], expected: 0 },
  { name: 'Example 3', args: [[4, 5, 6, 7]], expected: 4 },
];

// ════════════════════════════ Solution 1: Linear scan ════════════════════════════
const linear: SolutionSource = {
  name: 'Linear scan',
  approach: 'Walk the array once and keep the smallest number seen. It works for any array, rotated or not, but it is O(n).',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'findMin',
  code: `function findMin(nums) {
    let min = nums[0];
    for (let i = 1; i < nums.length; i++) {
        min = Math.min(min, nums[i]);
    }
    return min;
}`,
  python: {
    functionName: 'find_min',
    approach:
      'Walk the array once and keep the smallest number seen. It works for any array, rotated or not, but it is O(n). ' +
      'In Python, min(nums) does the same in one call.',
    code: `def find_min(nums: list[int]) -> int:
    min_val = nums[0]
    for i in range(1, len(nums)):
        min_val = min(min_val, nums[i])
    return min_val`,
    lines: [1, 2, 3, 4, 6],
    vars: { min_val: 'min' },
    watch: ['nums[i]', 'min_val'],
    iterationColumns: ['i', 'nums[i]', 'min_val'],
  },
  watch: ['nums[i]', 'min'],
  iterationColumns: ['i', 'nums[i]', 'min'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const i = ctx.vars.i as number | undefined;
    const a = array('nums', nums);
    pointer(a, 'i', i, 'blue');
    if (i !== undefined && i < nums.length) {
      mark(a, [...range(0, i, 'done'), [i, 'compare']]);
      lift(a, i);
    }
    return visual(ctx, [a]);
  },
};

// ════════════════════════════ Solution 2: Binary search ════════════════════════════
const binary: SolutionSource = {
  name: 'Binary search',
  approach:
    'Keep the minimum inside l..r. Look at the middle m. If nums[m] > nums[r], the numbers drop somewhere after m, ' +
    'so the minimum is right of m: l = m + 1. Otherwise m..r is sorted, so the minimum is m or left of it: r = m. ' +
    'When l meets r, that is the minimum.',
  complexity: { time: 'O(log n)', space: 'O(1)' },
  functionName: 'findMin',
  code: `function findMin(nums) {
    let l = 0;
    let r = nums.length - 1;
    while (l < r) {
        const m = Math.floor((l + r) / 2);
        if (nums[m] > nums[r]) {
            l = m + 1;
        } else {
            r = m;
        }
    }
    return nums[l];
}`,
  python: {
    functionName: 'find_min',
    code: `def find_min(nums: list[int]) -> int:
    l = 0
    r = len(nums) - 1
    while l < r:
        m = (l + r) // 2
        if nums[m] > nums[r]:
            l = m + 1
        else:
            r = m
    return nums[l]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12],
    watch: ['nums[m]', 'nums[r]', 'l', 'r'],
    iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  },
  watch: ['nums[m]', 'nums[r]', 'l', 'r'],
  iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const m = ctx.line >= 6 && ctx.line <= 9 ? (ctx.vars.m as number | undefined) : undefined;
    const a = searchRange(array('nums', nums), l, r, m);
    let message: Visual['message'];
    if (m !== undefined && r !== undefined && ctx.line === 6 && ctx.kind === 'test') {
      mark(a, [[r, 'compare']]);
      lift(a, r);
      message = ctx.cond
        ? { text: `${nums[m]} > ${nums[r]}: the drop is right of m`, tone: 'info' }
        : { text: `${nums[m]} ≤ ${nums[r]}: m..r is sorted, min is m or left`, tone: 'info' };
    }
    if (ctx.line === 12 && l !== undefined) mark(a, [[l, 'match']]);
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const findMinimumInRotatedSortedArray = defineProblem({
  id: 'find-minimum-in-rotated-sorted-array',
  title: 'Find Minimum in Rotated Sorted Array',
  difficulty: 'Medium',
  category: 'Binary Search',
  url: 'https://neetcode.io/problems/find-minimum-in-rotated-sorted-array',
  description:
    'You are given an array of length n which was originally sorted in ascending order. It has now been rotated between 1 and n times. ' +
    'For example, [1,2,3,4,5,6] rotated 4 times becomes [3,4,5,6,1,2]. All elements are unique. ' +
    'Return the minimum element of this array. A solution that runs in O(n) time is trivial; can you write one that runs in O(log n) time?',
  solutions: [linear, binary],
});
