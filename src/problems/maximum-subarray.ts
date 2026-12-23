import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Maximum Subarray (NeetCode 150 · Greedy)
 * The largest sum of a non-empty contiguous subarray.
 *
 * Two solutions:
 * - Brute force: the sum of every subarray i..j (O(n²))
 * - Kadane:      a running sum that restarts whenever it drops below 0, since a negative prefix only hurts (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[2, -3, 4, -2, 2, 1, -1, 4]], expected: 8 },
  { name: 'Example 2', args: [[-1]], expected: -1 },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function maxSubArray(nums) {
    let best = nums[0];
    for (let i = 0; i < nums.length; i++) {
        let sum = 0;
        for (let j = i; j < nums.length; j++) {
            sum += nums[j];
            best = Math.max(best, sum);
        }
    }
    return best;
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach: 'Try every start i. Walk j forward from i, adding nums[j], so sum is the sum of nums[i..j]. Keep the largest sum seen.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'maxSubArray',
  code: BRUTE_CODE,
  python: {
    functionName: 'max_sub_array',
    approach: 'Try every start i. Walk j forward from i, adding nums[j], so total is the sum of nums[i..j]. Keep the largest sum seen.',
    code: `def max_sub_array(nums: list[int]) -> int:
    best = nums[0]
    for i in range(len(nums)):
        total = 0
        for j in range(i, len(nums)):
            total += nums[j]
            best = max(best, total)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 10],
    vars: { total: 'sum' },
    watch: ['i', 'j', 'total', 'best'],
    iterationColumns: ['i', 'best'],
  },
  watch: ['i', 'j', 'sum', 'best'],
  iterationColumns: ['i', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const a = array('nums', nums);
    const inI = i !== undefined && i < nums.length;
    const inJ = inI && j !== undefined && j < nums.length;
    if (inJ) {
      mark(a, range(i, j + 1, 'compare'));
      lift(a, j);
    }
    pointer(a, 'i', inI ? i : undefined, 'blue');
    pointer(a, 'j', inJ ? j : undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === lineOf(BRUTE_CODE, 'best = Math.max')) message = { text: `Sum of ${i}..${j} = ${v.sum}`, tone: (v.sum as number) > (v.best as number) ? 'success' : 'info' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Kadane ════════════════════════════
const KADANE_CODE = `function maxSubArray(nums) {
    let best = nums[0];
    let sum = 0;
    let start = 0;
    for (let i = 0; i < nums.length; i++) {
        if (sum < 0) {
            sum = 0;
            start = i;
        }
        sum += nums[i];
        best = Math.max(best, sum);
    }
    return best;
}`;

const kadane: SolutionSource = {
  name: 'Kadane',
  approach:
    'sum is the best sum of a subarray that ends just before i. If it is negative, any subarray is better off without it: ' +
    'drop it and start fresh at i. Then add nums[i]. best is the largest sum seen. start only marks where the current run began.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'maxSubArray',
  code: KADANE_CODE,
  python: {
    functionName: 'max_sub_array',
    approach:
      'total is the best sum of a subarray that ends just before i. If it is negative, any subarray is better off without it: ' +
      'drop it and start fresh at i. Then add nums[i]. best is the largest sum seen. start only marks where the current run began.',
    code: `def max_sub_array(nums: list[int]) -> int:
    best = nums[0]
    total = 0
    start = 0
    for i, num in enumerate(nums):
        if total < 0:
            total = 0
            start = i
        total += num
        best = max(best, total)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 13],
    vars: { total: 'sum' },
    watch: ['i', 'num', 'total', 'best'],
    iterationColumns: ['i', 'total', 'best'],
  },
  watch: ['i', 'nums[i]', 'sum', 'best'],
  iterationColumns: ['i', 'sum', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const i = v.i as number | undefined;
    const start = v.start as number;
    const a = array('nums', nums);
    const inI = i !== undefined && i < nums.length;
    if (inI) {
      mark(a, [...range(start, i, 'compare'), [i, 'active']]);
      lift(a, i);
    }
    pointer(a, 'start', start, 'green');
    pointer(a, 'i', inI ? i : undefined, 'blue');
    let message: Visual['message'];
    if (ctx.line === lineOf(KADANE_CODE, 'if (sum < 0)') && ctx.kind === 'test' && ctx.cond) message = { text: `The run so far sums to ${v.sum}, below 0: drop it and start at ${i}`, tone: 'warning' };
    if (ctx.line === lineOf(KADANE_CODE, 'best = Math.max')) message = { text: `Best sum ending at ${i}: ${v.sum}`, tone: (v.sum as number) > (v.best as number) ? 'success' : 'info' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const maximumSubarray = defineProblem({
  id: 'maximum-subarray',
  title: 'Maximum Subarray',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/maximum-subarray',
  description: 'You are given an integer array nums. Find the non-empty contiguous subarray with the largest sum, and return that sum.',
  solutions: [bruteForce, kadane],
});
