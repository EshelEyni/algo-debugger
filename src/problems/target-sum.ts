import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Target Sum (NeetCode 150 · 2-D Dynamic Programming)
 * Put + or - before each number. Count the sign choices that add up to target.
 *
 * Two solutions:
 * - Sums map:     after each number, a map from every reachable sum to the number of ways to reach it (O(n · total))
 * - Subset count: the + numbers P and the - numbers N give P - N = target and P + N = total, so P = (total + target) / 2.
 *                 Count the subsets with that sum (O(n · total), one small array)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[2, 2, 2], 2], expected: 3 },
  { name: 'Example 2', args: [[1, 1, 1, 1, 1], 3], expected: 5 },
];

/** nums, with the current number x. */
function numbers(nums: number[], k: number | undefined) {
  const a = array('nums', nums);
  pointer(a, 'x', k, 'orange');
  lift(a, k);
  return a;
}

// ════════════════════════════ Solution 1: Sums map ════════════════════════════
const MAP_CODE = `function findTargetSumWays(nums, target) {
    let ways = new Map([[0, 1]]);
    for (const x of nums) {
        const next = new Map();
        for (const [sum, count] of ways) {
            next.set(sum + x, (next.get(sum + x) ?? 0) + count);
            next.set(sum - x, (next.get(sum - x) ?? 0) + count);
        }
        ways = next;
    }
    return ways.get(target) ?? 0;
}`;

/** A map of sum → ways, drawn sorted by sum, with the sums as labels. */
function sumsRow(id: string, label: string, map: Map<number, number>, hot: number[], target: number) {
  const keys = [...map.keys()].sort((p, q) => p - q);
  const a = array(id, keys.map((k) => map.get(k)!), label);
  a.indexLabels = keys.map(String);
  a.ids = keys.map((k) => `${id}:${k}`);
  mark(a, keys.map((k, idx) => [idx, hot.includes(k) ? 'active' : k === target ? 'match' : 'compare'] as [number, 'active' | 'match' | 'compare']));
  lift(a, ...keys.map((k, idx) => (hot.includes(k) ? idx : undefined)));
  return a;
}

const sumsMap: SolutionSource = {
  name: 'Sums map',
  approach:
    'ways maps each sum reachable with the numbers so far to the number of sign choices that reach it. It starts as {0: 1}. ' +
    'For the next number x, every sum s with count c leads to s + x and s - x, each c more ways. At the end, read ways[target].',
  complexity: { time: 'O(n · total)', space: 'O(total)' },
  functionName: 'findTargetSumWays',
  code: MAP_CODE,
  python: {
    functionName: 'find_target_sum_ways',
    approach:
      'ways maps each sum reachable with the numbers so far to the number of sign choices that reach it. It starts as {0: 1}. ' +
      'For the next number x, every total with a count leads to total + x and total - x, each count more ways. At the end, read ways[target]. ' +
      'A defaultdict(int) starts every new sum at 0, so += works at once.',
    code: `from collections import defaultdict


def find_target_sum_ways(nums: list[int], target: int) -> int:
    ways = {0: 1}
    for x in nums:
        next_ways = defaultdict(int)
        for total, count in ways.items():
            next_ways[total + x] += count
            next_ways[total - x] += count
        ways = next_ways
    return ways.get(target, 0)`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 9, 11],
    vars: { next_ways: 'next', total: 'sum' },
    watch: ['x', 'total', 'count', 'ways'],
    iterationColumns: ['x', 'ways'],
  },
  watch: ['x', 'sum', 'count', 'ways'],
  iterationColumns: ['x', 'ways'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const target = v.target as number;
    const k = ctx.loop?.line === lineOf(MAP_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const ways = v.ways as Map<number, number> | undefined;
    const next = v.next as Map<number, number> | undefined;
    const sum = v.sum as number | undefined;
    const x = v.x as number | undefined;
    const plus = ctx.line === lineOf(MAP_CODE, 'next.set(sum + x');
    const minus = ctx.line === lineOf(MAP_CODE, 'next.set(sum - x');
    const old = ways ? sumsRow('ways-sums', 'ways (count for each sum; labels: the sums)', ways, plus || minus ? [sum!] : [], target) : undefined;
    const nw = next ? sumsRow('next-sums', `next (after ${x})`, next, [], target) : undefined;
    let message: Visual['message'];
    if (plus) message = { text: `${sum} + ${x} = ${sum! + x!}: ${v.count} more ways`, tone: 'info' };
    if (minus) message = { text: `${sum} - ${x} = ${sum! - x!}: ${v.count} more ways`, tone: 'info' };
    return visual(ctx, [numbers(nums, k), old, nw], message);
  },
};

// ════════════════════════════ Solution 2: Subset count ════════════════════════════
const SUBSET_CODE = `function findTargetSumWays(nums, target) {
    const total = nums.reduce((a, b) => a + b, 0);
    if (Math.abs(target) > total || (total + target) % 2 !== 0) {
        return 0;
    }
    const goal = (total + target) / 2;
    const dp = new Array(goal + 1).fill(0);
    dp[0] = 1;
    for (const x of nums) {
        for (let s = goal; s >= x; s--) {
            dp[s] += dp[s - x];
        }
    }
    return dp[goal];
}`;

const subsetCount: SolutionSource = {
  name: 'Subset count',
  approach:
    'Let P be the sum of the + numbers and N of the - numbers. P - N = target and P + N = total, so P = (total + target) / 2. ' +
    'So count the subsets that add up to goal = P. dp[s] is the number of subsets of the numbers so far with sum s. ' +
    'For each x, walk s down from goal and add dp[s - x]: going down uses each number once.',
  complexity: { time: 'O(n · goal)', space: 'O(goal)' },
  functionName: 'findTargetSumWays',
  code: SUBSET_CODE,
  python: {
    functionName: 'find_target_sum_ways',
    code: `def find_target_sum_ways(nums: list[int], target: int) -> int:
    total = sum(nums)
    if abs(target) > total or (total + target) % 2 != 0:
        return 0
    goal = (total + target) // 2
    dp = [0] * (goal + 1)
    dp[0] = 1
    for x in nums:
        for s in range(goal, x - 1, -1):
            dp[s] += dp[s - x]
    return dp[goal]`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 14],
    watch: ['total', 'goal', 'x', 's', 'dp'],
    iterationColumns: ['x', 'dp'],
  },
  watch: ['total', 'goal', 'x', 's', 'dp'],
  iterationColumns: ['x', 'dp'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const k = ctx.loop?.line === lineOf(SUBSET_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const dp = v.dp as number[] | undefined;
    const s = v.s as number | undefined;
    const x = v.x as number | undefined;
    const adding = ctx.line === lineOf(SUBSET_CODE, 'dp[s] +=');
    let message: Visual['message'];
    if (ctx.line === lineOf(SUBSET_CODE, 'const goal')) message = { text: `The + numbers must add up to (${v.total} + ${v.target}) / 2 = ${((v.total as number) + (v.target as number)) / 2}`, tone: 'info' };
    if (adding && dp) message = { text: `Sum ${s}: ${dp[s!]} subsets without ${x}, plus ${dp[s! - x!]} with it (from ${s! - x!})`, tone: 'info' };
    const row = dp ? dpRow('dp-row', dp, 'dp (subsets with each sum)', { at: s !== undefined && x !== undefined && s >= x ? s : undefined, atName: 's', reads: adding ? [s! - x!] : [] }) : undefined;
    if (row && dp) pointer(row, 'goal', dp.length - 1, 'pink');
    return visual(ctx, [numbers(nums, k), row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const targetSum = defineProblem({
  id: 'target-sum',
  title: 'Target Sum',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/target-sum',
  description:
    'You are given an integer array nums and an integer target. Put "+" or "-" before each number, so the expression adds up to some value. ' +
    'Return the number of ways to make the expression equal target.',
  solutions: [sumsMap, subsetCount],
});
