import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf } from './dp';
import { array, lift, pointer, visual } from './draw';

/*
 * Partition Equal Subset Sum (NeetCode 150 · 1-D Dynamic Programming)
 * Two halves with equal sums exist exactly when some subset adds up to half the total.
 *
 * Two solutions:
 * - Set of sums: grow the set of every subset sum, one number at a time (O(n · total))
 * - DP array:    dp[s] says if some subset adds up to s, for s up to the target only (O(n · target))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3, 4]], expected: true },
  { name: 'Example 2', args: [[1, 2, 3, 4, 5]], expected: false },
  { name: 'Even total, no split', args: [[1, 2, 5]], expected: false },
];

/** nums, with the current number x. */
function numbers(nums: Value[], k: number | undefined) {
  const a = array('nums', nums);
  pointer(a, 'x', k, 'orange');
  lift(a, k);
  return a;
}

// ════════════════════════════ Solution 1: Set of sums ════════════════════════════
const SET_CODE = `function canPartition(nums) {
    const total = nums.reduce((a, b) => a + b, 0);
    if (total % 2 === 1) {
        return false;
    }
    const target = total / 2;
    let sums = new Set([0]);
    for (const x of nums) {
        const next = new Set(sums);
        for (const s of sums) {
            next.add(s + x);
        }
        sums = next;
        if (sums.has(target)) {
            return true;
        }
    }
    return false;
}`;

const setOfSums: SolutionSource = {
  name: 'Set of sums',
  approach:
    'If the total is odd, it cannot split evenly. Otherwise look for a subset that adds up to target = total / 2. ' +
    'sums holds every subset sum of the numbers so far, starting with {0}. For each x, every old sum s also gives s + x. ' +
    'Stop as soon as target appears.',
  complexity: { time: 'O(n · total)', space: 'O(total)' },
  functionName: 'canPartition',
  code: SET_CODE,
  python: {
    functionName: 'can_partition',
    approach:
      'If the total is odd, it cannot split evenly. Otherwise look for a subset that adds up to target = total // 2. ' +
      'sums holds every subset sum of the numbers so far, starting with {0}. For each x, every old sum s also gives s + x. ' +
      'A set comprehension builds these new sums, and |= adds them to the set. Stop as soon as target appears.',
    code: `def can_partition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    sums = {0}
    for x in nums:
        new_sums = {s + x for s in sums}
        sums |= new_sums
        if target in sums:
            return True
    return False`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 13, 14, 15, 18],
    vars: { new_sums: 'next' },
    watch: ['total', 'target', 'x', 'sums'],
    iterationColumns: ['x', 'sums'],
  },
  watch: ['total', 'target', 'x', 'sums'],
  iterationColumns: ['x', 'sums'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const total = v.total as number | undefined;
    const k = ctx.loop?.line === lineOf(SET_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const sums = (v.sums as Set<number> | undefined) ?? new Set<number>();
    const next = (v.next as Set<number> | undefined) ?? new Set<number>();
    const target = v.target as number | undefined;
    let row;
    if (total !== undefined && target !== undefined) {
      const all = Array.from({ length: total + 1 }, (_, s) => s);
      row = dpRow('sum-values', all, 'subset sums (green: made so far; yellow: new with x)', {
        good: (s) => sums.has(s),
        reads: [...next].filter((s) => !sums.has(s)),
      });
      pointer(row, 'target', target, 'pink');
      const s = v.s as number | undefined;
      if (ctx.line === lineOf(SET_CODE, 'next.add') && s !== undefined && s + (v.x as number) <= total) pointer(row, 's + x', s + (v.x as number), 'blue');
    }
    let message: Visual['message'];
    if (ctx.line === lineOf(SET_CODE, 'if (total % 2') && ctx.kind === 'test') message = ctx.cond ? { text: `The total ${total} is odd: no even split`, tone: 'danger' } : { text: `The total ${total} is even: look for a subset with ${total! / 2}`, tone: 'info' };
    if (ctx.line === lineOf(SET_CODE, 'return true')) message = { text: `A subset adds up to ${target}: the rest adds up to ${target} too`, tone: 'success' };
    return visual(ctx, [numbers(nums, k), row], message);
  },
};

// ════════════════════════════ Solution 2: DP array ════════════════════════════
const DP_CODE = `function canPartition(nums) {
    const total = nums.reduce((a, b) => a + b, 0);
    if (total % 2 === 1) {
        return false;
    }
    const target = total / 2;
    const dp = new Array(target + 1).fill(false);
    dp[0] = true;
    for (const x of nums) {
        for (let s = target; s >= x; s--) {
            if (dp[s - x]) {
                dp[s] = true;
            }
        }
    }
    return dp[target];
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[s] is true when some subset of the numbers so far adds up to s. Only sums up to target matter. For each x, ' +
    'a sum s is reachable if s - x was. Walk s from high to low, so this pass only reads values from before x: each number is used once.',
  complexity: { time: 'O(n · target)', space: 'O(target)' },
  functionName: 'canPartition',
  code: DP_CODE,
  python: {
    functionName: 'can_partition',
    code: `def can_partition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):
            if dp[s - x]:
                dp[s] = True
    return dp[target]`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 16],
    watch: ['x', 's', 'dp[s - x] if s >= x else None', 'dp'],
    iterationColumns: ['x', 'dp'],
  },
  watch: ['x', 's', 'dp[s - x]', 'dp'],
  iterationColumns: ['x', 'dp'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const dp = v.dp as boolean[] | undefined;
    const k = ctx.loop?.line === lineOf(DP_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const s = v.s as number | undefined;
    const x = v.x as number | undefined;
    const testing = ctx.line === lineOf(DP_CODE, 'if (dp[s - x])') && ctx.kind === 'test';
    const at = s !== undefined && x !== undefined && s >= x ? s : undefined;
    const row = dp
      ? dpRow('dp-row', dp.map((b) => (b ? 'T' : 'F')), 'dp (can a subset add up to s?)', { at, atName: 's', reads: testing ? [s! - x!] : [], good: (m) => dp[m] })
      : undefined;
    if (row && dp) pointer(row, 'target', dp.length - 1, 'pink');
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `${s! - x!} can be made, so ${s! - x!} + ${x} = ${s} can too`, tone: 'success' } : { text: `${s! - x!} cannot be made yet`, tone: 'info' };
    if (ctx.line === lineOf(DP_CODE, 'if (total % 2') && ctx.kind === 'test') message = ctx.cond ? { text: `The total ${v.total} is odd: no even split`, tone: 'danger' } : { text: `The total ${v.total} is even: look for a subset with ${(v.total as number) / 2}`, tone: 'info' };
    return visual(ctx, [numbers(nums, k), row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const partitionEqualSubsetSum = defineProblem({
  id: 'partition-equal-subset-sum',
  title: 'Partition Equal Subset Sum',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/partition-equal-subset-sum',
  description:
    'You are given an integer array nums. Return true if you can split it into two subsets with equal sums, and false otherwise.',
  solutions: [setOfSums, dpArray],
});
