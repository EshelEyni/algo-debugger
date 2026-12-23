import type { SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf, windowRow } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * House Robber II (NeetCode 150 · 1-D Dynamic Programming)
 * The houses are on a circle, so the first and last houses are neighbors. They cannot both be robbed.
 * So solve House Robber twice: without the last house (0..n-2), and without the first (1..n-1). Take the better.
 *
 * Two solutions:
 * - DP array:      the House Robber dp array, once for each range (O(n) space)
 * - Two variables: the same, keeping only the last two values (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[3, 4, 3]], expected: 4 },
  { name: 'Example 2', args: [[2, 9, 8, 3, 6]], expected: 15 },
  { name: 'Four houses', args: [[1, 2, 3, 1]], expected: 4 },
];

/** The houses on the circle; houses outside lo..hi are left out of this run. */
function houses(ctx: StepContext, at: number | undefined) {
  const v = ctx.vars;
  const nums = v.nums as number[];
  const a = array('nums', nums, v.lo === undefined ? 'houses (in a circle)' : `houses (this run: ${v.lo}..${v.hi})`);
  if (v.lo !== undefined) mark(a, [...range(0, v.lo as number, 'dim'), ...range((v.hi as number) + 1, nums.length, 'dim')]);
  pointer(a, 'house', at, 'orange');
  return a;
}

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const ARRAY_CODE = `function rob(nums) {
    if (nums.length === 1) {
        return nums[0];
    }
    let answer = 0;
    for (const [lo, hi] of [[0, nums.length - 2], [1, nums.length - 1]]) {
        const dp = new Array(hi - lo + 2).fill(0);
        dp[1] = nums[lo];
        for (let i = 2; i < dp.length; i++) {
            dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[lo + i - 1]);
        }
        answer = Math.max(answer, dp[dp.length - 1]);
    }
    return answer;
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'Rob houses 0..n-2 (skip the last) or houses 1..n-1 (skip the first): one of the two is always allowed. ' +
    'Each run is House Robber: dp[i] is the best from the first i houses of the range, max(skip: dp[i - 1], rob: dp[i - 2] + house). ' +
    'The answer is the better run.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'rob',
  code: ARRAY_CODE,
  python: {
    functionName: 'rob',
    code: `def rob(nums: list[int]) -> int:
    n = len(nums)
    if n == 1:
        return nums[0]
    answer = 0
    for lo, hi in [(0, n - 2), (1, n - 1)]:
        dp = [0] * (hi - lo + 2)
        dp[1] = nums[lo]
        for i in range(2, len(dp)):
            dp[i] = max(dp[i - 1], dp[i - 2] + nums[lo + i - 1])
        answer = max(answer, dp[-1])
    return answer`,
    lines: [1, 2, 2, 3, 5, 6, 7, 8, 9, 10, 12, 14],
    watch: ['lo', 'hi', 'i', 'dp', 'answer'],
    iterationColumns: ['lo', 'hi', 'dp', 'answer'],
  },
  watch: ['lo', 'hi', 'i', 'dp', 'answer'],
  iterationColumns: ['lo', 'hi', 'dp', 'answer'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const dp = v.dp as number[] | undefined;
    const i = v.i as number | undefined;
    const lo = v.lo as number | undefined;
    const filling = ctx.line === lineOf(ARRAY_CODE, 'dp[i] =');
    const house = dp && lo !== undefined && i !== undefined && i < dp.length ? lo + i - 1 : undefined;
    const a = houses(ctx, house);
    let message: Visual['message'];
    if (filling && dp) {
      const skip = dp[i! - 1];
      const take = dp[i! - 2] + nums[house!];
      lift(a, house);
      message = { text: `House ${house}: skip → ${skip}; rob → ${dp[i! - 2]} + ${nums[house!]} = ${take}. Best: ${Math.max(skip, take)}`, tone: 'info' };
    }
    if (ctx.line === lineOf(ARRAY_CODE, 'answer = Math.max')) message = { text: `This run's best is ${dp![dp!.length - 1]}`, tone: 'success' };
    const row = dp ? dpRow('dp-row', dp, 'dp (best from the first i houses of this run)', { at: i, reads: filling ? [i! - 1, i! - 2] : [], dim: (k) => i !== undefined && k > i }) : undefined;
    return visual(ctx, [a, row], message);
  },
};

// ════════════════════════════ Solution 2: Two variables ════════════════════════════
const VARS_CODE = `function rob(nums) {
    if (nums.length === 1) {
        return nums[0];
    }
    let answer = 0;
    for (const [lo, hi] of [[0, nums.length - 2], [1, nums.length - 1]]) {
        let before = 0;
        let best = 0;
        for (let i = lo; i <= hi; i++) {
            const next = Math.max(best, before + nums[i]);
            before = best;
            best = next;
        }
        answer = Math.max(answer, best);
    }
    return answer;
}`;

const twoVariables: SolutionSource = {
  name: 'Two variables',
  approach:
    'The same two runs, 0..n-2 and 1..n-1. Each run keeps best (the most so far) and before (the same one house earlier). ' +
    'For house i: next = max(best, before + nums[i]), then shift. The answer is the better run.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'rob',
  code: VARS_CODE,
  python: {
    functionName: 'rob',
    approach:
      'The same two runs, 0..n-2 and 1..n-1. Each run keeps best (the most so far) and before (the same one house earlier). ' +
      'For house i: next_best = max(best, before + nums[i]). Then shift both in one line: before, best = best, next_best. The answer is the better run.',
    code: `def rob(nums: list[int]) -> int:
    n = len(nums)
    if n == 1:
        return nums[0]
    answer = 0
    for lo, hi in [(0, n - 2), (1, n - 1)]:
        before = 0
        best = 0
        for i in range(lo, hi + 1):
            next_best = max(best, before + nums[i])
            before, best = best, next_best
        answer = max(answer, best)
    return answer`,
    lines: [1, 2, 2, 3, 5, 6, 7, 8, 9, 10, 11, 14, 16],
    vars: { next_best: 'next' },
    watch: ['lo', 'hi', 'i', 'before', 'best', 'answer'],
    iterationColumns: ['lo', 'hi', 'best', 'answer'],
  },
  watch: ['lo', 'hi', 'i', 'before', 'best', 'answer'],
  iterationColumns: ['lo', 'hi', 'best', 'answer'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const i = v.i as number | undefined;
    const at = i !== undefined && i <= (v.hi as number) ? i : undefined;
    const a = houses(ctx, at);
    const computing = ctx.line === lineOf(VARS_CODE, 'const next');
    let message: Visual['message'];
    if (computing) {
      lift(a, i);
      const take = (v.before as number) + nums[i!];
      message = { text: `House ${i}: skip → ${v.best}; rob → ${v.before} + ${nums[i!]} = ${take}. Best: ${Math.max(v.best as number, take)}`, tone: 'info' };
    }
    if (ctx.line === lineOf(VARS_CODE, 'answer = Math.max')) message = { text: `This run's best is ${v.best}`, tone: 'success' };
    const active = computing ? 'next' : ctx.line === lineOf(VARS_CODE, 'before = best') ? 'before' : ctx.line === lineOf(VARS_CODE, 'best = next') ? 'best' : undefined;
    const w = v.lo !== undefined ? windowRow('window', 'the values kept', [['before', v.before], ['best', v.best], ['next', v.next]], active) : undefined;
    return visual(ctx, [a, w], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const houseRobberIi = defineProblem({
  id: 'house-robber-ii',
  title: 'House Robber II',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/house-robber-ii',
  description:
    'You are given an integer array nums, where nums[i] is the money in the ith house. The houses are in a circle: the first and last ' +
    'houses are neighbors. You cannot rob two neighbor houses. Return the most money you can rob.',
  solutions: [dpArray, twoVariables],
});
