import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf, windowRow } from './dp';
import { array, lift, mark, visual } from './draw';

/*
 * Min Cost Climbing Stairs (NeetCode 150 · 1-D Dynamic Programming)
 * cost[i] is paid when you step off step i, and you climb 1 or 2 steps. You start on step 0 or 1 for free.
 * The top is step n. The cheapest way onto step i comes from i - 1 or i - 2.
 *
 * Two solutions:
 * - DP array:      dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]) (O(n) space)
 * - Two variables: keep only the last two dp values (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3]], expected: 2 },
  { name: 'Example 2', args: [[1, 2, 1, 2, 1, 1, 1]], expected: 4 },
];

/** The cost array, with the two steps the current dp value comes from. */
function costRow(cost: number[], i: number | undefined, reading: boolean) {
  const a = array('cost', cost, 'cost (paid when you leave a step)');
  if (reading && i !== undefined) {
    mark(a, [[i - 1, 'compare'], [i - 2, 'compare']]);
    lift(a, i - 1, i - 2);
  }
  return a;
}

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const ARRAY_CODE = `function minCostClimbingStairs(cost) {
    const n = cost.length;
    const dp = new Array(n + 1).fill(0);
    for (let i = 2; i <= n; i++) {
        dp[i] = Math.min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
    }
    return dp[n];
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[i] is the least cost to stand on step i. Steps 0 and 1 are free starts, so dp[0] = dp[1] = 0. ' +
    'You reach step i from i - 1 (paying cost[i - 1]) or from i - 2 (paying cost[i - 2]). Take the cheaper. The answer is dp[n], the top.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'minCostClimbingStairs',
  code: ARRAY_CODE,
  python: {
    functionName: 'min_cost_climbing_stairs',
    code: `def min_cost_climbing_stairs(cost: list[int]) -> int:
    n = len(cost)
    dp = [0] * (n + 1)
    for i in range(2, n + 1):
        dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2])
    return dp[n]`,
    lines: [1, 2, 3, 4, 5, 7],
    watch: ['i', 'dp[i - 1] + cost[i - 1]', 'dp[i - 2] + cost[i - 2]', 'dp'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'dp[i - 1] + cost[i - 1]', 'dp[i - 2] + cost[i - 2]', 'dp'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[] | undefined;
    const cost = v.cost as number[];
    const i = v.i as number | undefined;
    const filling = ctx.line === lineOf(ARRAY_CODE, 'dp[i] =');
    let message: Visual['message'];
    if (filling && dp) {
      const one = dp[i! - 1] + cost[i! - 1];
      const two = dp[i! - 2] + cost[i! - 2];
      message = { text: `From step ${i! - 1}: ${dp[i! - 1]} + ${cost[i! - 1]} = ${one}. From step ${i! - 2}: ${dp[i! - 2]} + ${cost[i! - 2]} = ${two}. Take ${Math.min(one, two)}`, tone: 'info' };
    }
    const row = dp ? dpRow('dp-row', dp, 'dp (least cost to stand on step i; the last cell is the top)', { at: i, reads: filling ? [i! - 1, i! - 2] : [], dim: (k) => i !== undefined && k > i }) : undefined;
    return visual(ctx, [costRow(cost, i, filling), row], message);
  },
};

// ════════════════════════════ Solution 2: Two variables ════════════════════════════
const VARS_CODE = `function minCostClimbingStairs(cost) {
    let a = 0;
    let b = 0;
    for (let i = 2; i <= cost.length; i++) {
        const c = Math.min(b + cost[i - 1], a + cost[i - 2]);
        a = b;
        b = c;
    }
    return b;
}`;

const twoVariables: SolutionSource = {
  name: 'Two variables',
  approach:
    'dp[i] only reads dp[i - 1] and dp[i - 2]. So keep a = dp[i - 2] and b = dp[i - 1]. Each pass computes c = dp[i], then shifts: a = b, b = c. ' +
    'At the end, b is the cost to reach the top.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'minCostClimbingStairs',
  code: VARS_CODE,
  python: {
    functionName: 'min_cost_climbing_stairs',
    approach:
      'dp[i] only reads dp[i - 1] and dp[i - 2]. So keep a = dp[i - 2] and b = dp[i - 1]. Each pass computes c = dp[i], ' +
      'then shifts both in one line: a, b = b, c. At the end, b is the cost to reach the top.',
    code: `def min_cost_climbing_stairs(cost: list[int]) -> int:
    a = 0
    b = 0
    for i in range(2, len(cost) + 1):
        c = min(b + cost[i - 1], a + cost[i - 2])
        a, b = b, c
    return b`,
    lines: [1, 2, 3, 4, 5, 6, 9],
    watch: ['i', 'a', 'b', 'c'],
    iterationColumns: ['i', 'a', 'b'],
  },
  watch: ['i', 'a', 'b', 'c'],
  iterationColumns: ['i', 'a', 'b'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const cost = v.cost as number[];
    const i = v.i as number | undefined;
    const computing = ctx.line === lineOf(VARS_CODE, 'const c');
    const active = computing ? 'c' : ctx.line === lineOf(VARS_CODE, 'a = b') ? 'a' : ctx.line === lineOf(VARS_CODE, 'b = c') ? 'b' : undefined;
    const row = windowRow('window', 'a = dp[i - 2], b = dp[i - 1], c = dp[i]', [['a', v.a], ['b', v.b], ['c', v.c]], active);
    let message: Visual['message'];
    if (computing) {
      const one = (v.b as number) + cost[i! - 1];
      const two = (v.a as number) + cost[i! - 2];
      message = { text: `Step ${i}: min(${v.b} + ${cost[i! - 1]}, ${v.a} + ${cost[i! - 2]}) = ${Math.min(one, two)}`, tone: 'info' };
    }
    return visual(ctx, [costRow(cost, i, computing), row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const minCostClimbingStairs = defineProblem({
  id: 'min-cost-climbing-stairs',
  title: 'Min Cost Climbing Stairs',
  difficulty: 'Easy',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/min-cost-climbing-stairs',
  description:
    'You are given an array cost, where cost[i] is the cost of taking a step from the ith floor. After paying, you can climb 1 or 2 steps. ' +
    'You may start at index 0 or index 1. Return the minimum cost to reach the top, just past the last index.',
  solutions: [dpArray, twoVariables],
});
