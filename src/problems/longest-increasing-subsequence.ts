import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Longest Increasing Subsequence (NeetCode 150 · 1-D Dynamic Programming)
 * A subsequence keeps the order but may skip numbers. Find the longest one that strictly increases.
 *
 * Two solutions:
 * - DP array: dp[i] = the longest increasing subsequence that ends at nums[i] (O(n²))
 * - Tails:    tails[k] = the smallest last number of an increasing subsequence of length k + 1; binary search it (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[9, 1, 4, 2, 3, 3, 7]], expected: 4 },
  { name: 'Example 2', args: [[0, 3, 1, 3, 2, 3]], expected: 4 },
];

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const DP_CODE = `function lengthOfLIS(nums) {
    const dp = new Array(nums.length).fill(1);
    for (let i = 1; i < nums.length; i++) {
        for (let j = 0; j < i; j++) {
            if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
            }
        }
    }
    return Math.max(...dp);
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[i] is the length of the longest increasing subsequence that ends at nums[i]. Alone, nums[i] gives 1. ' +
    'For each earlier j with nums[j] < nums[i], nums[i] can extend the subsequence that ends at j: dp[j] + 1. Keep the best. ' +
    'The answer is the largest dp value.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'lengthOfLIS',
  code: DP_CODE,
  python: {
    functionName: 'length_of_lis',
    code: `def length_of_lis(nums: list[int]) -> int:
    dp = [1] * len(nums)
    for i in range(1, len(nums)):
        for j in range(i):
            if nums[j] < nums[i] and dp[j] + 1 > dp[i]:
                dp[i] = dp[j] + 1
    return max(dp)`,
    lines: [1, 2, 3, 4, 5, 6, 10],
    watch: ['i', 'j', 'nums[j] < nums[i]', 'dp'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'j', 'nums[j] < nums[i]', 'dp'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const dp = v.dp as number[] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const n = nums.length;
    const at = i !== undefined && i < n ? i : undefined;
    const testing = ctx.line === lineOf(DP_CODE, 'if (nums[j] < nums[i]') && ctx.kind === 'test';
    const a = array('nums', nums);
    pointer(a, 'i', at, 'blue');
    pointer(a, 'j', at !== undefined && j !== undefined && j < at ? j : undefined, 'orange');
    let message: Visual['message'];
    if (testing) {
      const smaller = nums[j!] < nums[i!];
      mark(a, [[j!, smaller ? 'match' : 'mismatch'], [i!, 'active']]);
      lift(a, i, j);
      message = !smaller
        ? { text: `${nums[j!]} is not smaller than ${nums[i!]}: cannot come before it`, tone: 'info' }
        : ctx.cond
          ? { text: `${nums[i!]} extends the subsequence ending at ${nums[j!]}: ${dp![j!]} + 1 = ${dp![j!] + 1}`, tone: 'success' }
          : { text: `${nums[i!]} could extend ${nums[j!]}, but ${dp![j!]} + 1 is not longer than ${dp![i!]}`, tone: 'info' };
    }
    const row = dp ? dpRow('dp-row', dp, 'dp (longest increasing subsequence ending here)', { at, reads: testing ? [j] : [], dim: (k) => at !== undefined && k > at }) : undefined;
    return visual(ctx, [a, row], message);
  },
};

// ════════════════════════════ Solution 2: Tails ════════════════════════════
const TAILS_CODE = `function lengthOfLIS(nums) {
    const tails = [];
    for (const x of nums) {
        let lo = 0;
        let hi = tails.length;
        while (lo < hi) {
            const mid = Math.floor((lo + hi) / 2);
            if (tails[mid] < x) {
                lo = mid + 1;
            } else {
                hi = mid;
            }
        }
        tails[lo] = x;
    }
    return tails.length;
}`;

const tailsSolution: SolutionSource = {
  name: 'Tails',
  approach:
    'tails[k] is the smallest number that can end an increasing subsequence of length k + 1. tails always increases. ' +
    'For each x, binary search the first tail that is not smaller than x. Put x there: it is a smaller end for that length. ' +
    'If every tail is smaller, x extends the longest one, and tails grows. The answer is tails.length. (tails itself is not always a real subsequence.)',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'lengthOfLIS',
  code: TAILS_CODE,
  python: {
    functionName: 'length_of_lis',
    approach:
      'tails[k] is the smallest number that can end an increasing subsequence of length k + 1. tails always increases. ' +
      'So Python can do the binary search: bisect_left(tails, x) gives the index of the first tail that is not smaller than x. ' +
      'Put x there: it is a smaller end for that length. If every tail is smaller, the index is len(tails), and x extends the longest one. ' +
      'The answer is len(tails). (tails itself is not always a real subsequence.)',
    code: `from bisect import bisect_left


def length_of_lis(nums: list[int]) -> int:
    tails = []
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)`,
    lines: [0, 0, 0, 1, 2, 3, 4, 14, 14, 14, 14, 16],
    vars: { i: 'lo' },
    // After the JavaScript search, lo and hi meet at the index that bisect_left returns.
    convert: (v) => ('lo' in v ? { ...v, hi: v.lo } : v),
    watch: ['x', 'i', 'i == len(tails)', 'tails'],
    iterationColumns: ['x', 'i', 'tails'],
  },
  watch: ['x', 'lo', 'hi', 'tails'],
  iterationColumns: ['x', 'tails'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const tails = (v.tails as number[] | undefined) ?? [];
    const k = ctx.loop?.line === lineOf(TAILS_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const a = array('nums', nums);
    pointer(a, 'x', k, 'orange');
    lift(a, k);
    const t = array('tails', tails, 'tails (smallest end for each length)');
    t.indexLabels = tails.map((_, m) => `len ${m + 1}`);
    const lo = v.lo as number | undefined;
    const hi = v.hi as number | undefined;
    if (lo !== undefined && hi !== undefined) {
      mark(t, tails.map((_, m) => [m, m < lo || m >= hi ? 'dim' : 'compare'] as [number, 'dim' | 'compare']));
      pointer(t, 'lo', lo, 'blue');
      pointer(t, 'hi', hi, 'purple');
    }
    const mid = v.mid as number | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(TAILS_CODE, 'if (tails[mid] < x)') && ctx.kind === 'test') {
      mark(t, [[mid!, 'active']]);
      lift(t, mid);
      message = ctx.cond ? { text: `${tails[mid!]} < ${v.x}: look right of ${mid}`, tone: 'info' } : { text: `${tails[mid!]} >= ${v.x}: the spot is at ${mid} or left`, tone: 'info' };
    }
    if (ctx.line === lineOf(TAILS_CODE, 'tails[lo] = x')) {
      message = lo === tails.length ? { text: `${v.x} is bigger than every tail: the longest grows to ${lo! + 1}`, tone: 'success' } : { text: `${v.x} replaces ${tails[lo!]}: a smaller end for length ${lo! + 1}`, tone: 'warning' };
    }
    return visual(ctx, [a, t], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const longestIncreasingSubsequence = defineProblem({
  id: 'longest-increasing-subsequence',
  title: 'Longest Increasing Subsequence',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/longest-increasing-subsequence',
  description:
    'You are given an integer array nums. Return the length of the longest strictly increasing subsequence. ' +
    'A subsequence keeps the order of the elements, but may leave some out.',
  solutions: [dpArray, tailsSolution],
});
