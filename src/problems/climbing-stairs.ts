import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf, windowRow } from './dp';
import { visual } from './draw';

/*
 * Climbing Stairs (NeetCode 150 · 1-D Dynamic Programming)
 * Each move climbs 1 or 2 steps. The last move onto step i comes from step i - 1 or step i - 2,
 * so ways(i) = ways(i - 1) + ways(i - 2).
 *
 * Two solutions:
 * - DP array:      fill dp[0..n] from the bottom up (O(n) space)
 * - Two variables: only the last two values are ever read, so keep just those (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [2], expected: 2 },
  { name: 'Example 2', args: [3], expected: 3 },
  { name: 'Five steps', args: [5], expected: 8 },
];

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const ARRAY_CODE = `function climbStairs(n) {
    const dp = new Array(n + 1).fill(0);
    dp[0] = 1;
    dp[1] = 1;
    for (let i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[i] is the number of ways to reach step i. There is one way to stand at step 0 (do nothing) and one way to reach step 1. ' +
    'The last move onto step i is a 1-step from i - 1 or a 2-step from i - 2, so dp[i] = dp[i - 1] + dp[i - 2].',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'climbStairs',
  code: ARRAY_CODE,
  python: {
    functionName: 'climb_stairs',
    code: `def climb_stairs(n: int) -> int:
    dp = [0] * (n + 1)
    dp[0] = 1
    dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]`,
    lines: [1, 2, 3, 4, 5, 6, 8],
    watch: ['i', 'dp[i - 1]', 'dp[i - 2]', 'dp'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'dp[i - 1]', 'dp[i - 2]', 'dp'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[] | undefined;
    const i = v.i as number | undefined;
    const filling = ctx.line === lineOf(ARRAY_CODE, 'dp[i] =');
    let message: Visual['message'];
    if (filling && dp) message = { text: `Ways to step ${i} = ways to step ${i! - 1} + ways to step ${i! - 2} = ${dp[i! - 1]} + ${dp[i! - 2]} = ${dp[i! - 1] + dp[i! - 2]}`, tone: 'info' };
    const row = dp ? dpRow('dp-row', dp, 'dp (ways to reach step i)', { at: i, reads: filling ? [i! - 1, i! - 2] : [], dim: (k) => i !== undefined && k > i }) : undefined;
    return visual(ctx, [row], message);
  },
};

// ════════════════════════════ Solution 2: Two variables ════════════════════════════
const VARS_CODE = `function climbStairs(n) {
    let prev = 1;
    let cur = 1;
    for (let i = 2; i <= n; i++) {
        const next = prev + cur;
        prev = cur;
        cur = next;
    }
    return cur;
}`;

const twoVariables: SolutionSource = {
  name: 'Two variables',
  approach:
    'dp[i] only reads dp[i - 1] and dp[i - 2], so the whole array is not needed. cur is the ways to reach step i - 1 and prev the ways ' +
    'to reach step i - 2. Each pass computes next = prev + cur, then shifts both up one step.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'climbStairs',
  code: VARS_CODE,
  python: {
    functionName: 'climb_stairs',
    approach:
      'dp[i] only reads dp[i - 1] and dp[i - 2], so the whole list is not needed. cur is the ways to reach step i - 1 and prev the ways ' +
      'to reach step i - 2. Each pass computes next_ways = prev + cur, then shifts both up one step. ' +
      'The shift is one line in Python: prev, cur = cur, next_ways.',
    code: `def climb_stairs(n: int) -> int:
    prev = 1
    cur = 1
    for i in range(2, n + 1):
        next_ways = prev + cur
        prev, cur = cur, next_ways
    return cur`,
    lines: [1, 2, 3, 4, 5, 6, 9],
    vars: { next_ways: 'next' },
    watch: ['i', 'prev', 'cur', 'next_ways'],
    iterationColumns: ['i', 'prev', 'cur'],
  },
  watch: ['i', 'prev', 'cur', 'next'],
  iterationColumns: ['i', 'prev', 'cur'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const active = ctx.line === lineOf(VARS_CODE, 'prev = cur') ? 'prev' : ctx.line === lineOf(VARS_CODE, 'cur = next') ? 'cur' : ctx.line === lineOf(VARS_CODE, 'const next') ? 'next' : undefined;
    const row = windowRow('window', 'the values kept', [['prev', v.prev], ['cur', v.cur], ['next', v.next]], active);
    let message: Visual['message'];
    if (active === 'next') message = { text: `Ways to step ${v.i} = ${v.prev} + ${v.cur} = ${(v.prev as number) + (v.cur as number)}`, tone: 'info' };
    if (active === 'prev') message = { text: 'Move up one step: prev takes cur, cur takes the new value', tone: 'info' };
    return visual(ctx, [row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const climbingStairs = defineProblem({
  id: 'climbing-stairs',
  title: 'Climbing Stairs',
  difficulty: 'Easy',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/climbing-stairs',
  description:
    'You are given an integer n, the number of steps to reach the top. Each move, you can climb 1 or 2 steps. ' +
    'Return the number of distinct ways to climb to the top.',
  solutions: [dpArray, twoVariables],
});
