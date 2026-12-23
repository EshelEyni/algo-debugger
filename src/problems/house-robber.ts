import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf, windowRow } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * House Robber (NeetCode 150 · 1-D Dynamic Programming)
 * You cannot rob two neighbor houses. For each house: skip it (keep the best so far), or rob it and add
 * the best from two houses back.
 *
 * Two solutions:
 * - DP array:      dp[i] = best from the first i houses = max(dp[i - 1], dp[i - 2] + nums[i - 1]) (O(n) space)
 * - Two variables: keep only the last two dp values (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 1, 3, 3]], expected: 4 },
  { name: 'Example 2', args: [[2, 9, 8, 3, 6]], expected: 16 },
];

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const ARRAY_CODE = `function rob(nums) {
    const n = nums.length;
    const dp = new Array(n + 1).fill(0);
    dp[1] = nums[0];
    for (let i = 2; i <= n; i++) {
        dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i - 1]);
    }
    return dp[n];
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[i] is the most money from the first i houses. dp[0] = 0 and dp[1] = nums[0]. For house i - 1 there are two choices: ' +
    'skip it and keep dp[i - 1], or rob it and add it to dp[i - 2] (its neighbor is skipped). dp[i] is the larger.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'rob',
  code: ARRAY_CODE,
  python: {
    functionName: 'rob',
    code: `def rob(nums: list[int]) -> int:
    n = len(nums)
    dp = [0] * (n + 1)
    dp[1] = nums[0]
    for i in range(2, n + 1):
        dp[i] = max(dp[i - 1], dp[i - 2] + nums[i - 1])
    return dp[n]`,
    lines: [1, 2, 3, 4, 5, 6, 8],
    watch: ['i', 'dp[i - 1]', 'dp[i - 2] + nums[i - 1]', 'dp'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'dp[i - 1]', 'dp[i - 2] + nums[i - 1]', 'dp'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const dp = v.dp as number[] | undefined;
    const i = v.i as number | undefined;
    const filling = ctx.line === lineOf(ARRAY_CODE, 'dp[i] =');
    const houses = array('nums', nums, 'houses');
    let message: Visual['message'];
    if (filling && dp) {
      const skip = dp[i! - 1];
      const take = dp[i! - 2] + nums[i! - 1];
      mark(houses, [[i! - 1, take > skip ? 'match' : 'dim']]);
      lift(houses, i! - 1);
      message = { text: `House ${i! - 1}: skip it → ${skip}; rob it → ${dp[i! - 2]} + ${nums[i! - 1]} = ${take}. Best: ${Math.max(skip, take)}`, tone: 'info' };
    }
    pointer(houses, 'house', i !== undefined && i <= nums.length ? i - 1 : undefined, 'orange');
    const labels = dp?.map((_, k) => (k === 0 ? 'none' : `0..${k - 1}`));
    const row = dp ? dpRow('dp-row', dp, 'dp (best from the first i houses)', { at: i, reads: filling ? [i! - 1, i! - 2] : [], dim: (k) => i !== undefined && k > i, labels }) : undefined;
    return visual(ctx, [houses, row], message);
  },
};

// ════════════════════════════ Solution 2: Two variables ════════════════════════════
const VARS_CODE = `function rob(nums) {
    let before = 0;
    let best = 0;
    for (const x of nums) {
        const next = Math.max(best, before + x);
        before = best;
        best = next;
    }
    return best;
}`;

const twoVariables: SolutionSource = {
  name: 'Two variables',
  approach:
    'best is the most money from the houses so far, and before is the same one house earlier. For the next house x: ' +
    'skip it (best) or rob it (before + x). Then shift: before = best, best = the new value.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'rob',
  code: VARS_CODE,
  python: {
    functionName: 'rob',
    approach:
      'best is the most money from the houses so far, and before is the same one house earlier. For the next house x: ' +
      'skip it (best) or rob it (before + x). Then shift both in one line: before, best = best, next_best.',
    code: `def rob(nums: list[int]) -> int:
    before = 0
    best = 0
    for x in nums:
        next_best = max(best, before + x)
        before, best = best, next_best
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 9],
    vars: { next_best: 'next' },
    watch: ['x', 'before', 'best', 'next_best'],
    iterationColumns: ['x', 'before', 'best'],
  },
  watch: ['x', 'before', 'best', 'next'],
  iterationColumns: ['x', 'before', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const k = ctx.loop?.line === lineOf(VARS_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const houses = array('nums', nums, 'houses');
    pointer(houses, 'x', k, 'orange');
    const computing = ctx.line === lineOf(VARS_CODE, 'const next');
    let message: Visual['message'];
    if (computing) {
      lift(houses, k);
      const take = (v.before as number) + (v.x as number);
      message = { text: `Skip ${v.x} → ${v.best}; rob it → ${v.before} + ${v.x} = ${take}. Best: ${Math.max(v.best as number, take)}`, tone: 'info' };
    }
    const active = computing ? 'next' : ctx.line === lineOf(VARS_CODE, 'before = best') ? 'before' : ctx.line === lineOf(VARS_CODE, 'best = next') ? 'best' : undefined;
    return visual(ctx, [houses, windowRow('window', 'the values kept', [['before', v.before], ['best', v.best], ['next', v.next]], active)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const houseRobber = defineProblem({
  id: 'house-robber',
  title: 'House Robber',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/house-robber',
  description:
    'You are given an integer array nums, where nums[i] is the money in the ith house on a street. You cannot rob two neighbor houses. ' +
    'Return the most money you can rob.',
  solutions: [dpArray, twoVariables],
});
