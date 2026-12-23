import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, dpTable, lineOf } from './dp';
import { array, lift, pointer, visual } from './draw';

/*
 * Coin Change II (NeetCode 150 · 2-D Dynamic Programming)
 * Count the combinations (not orders) of coins that add up to amount. Handling the coins one kind at a time
 * counts each combination once: first decide how many of coin 1, then of coin 2, and so on.
 *
 * Two solutions:
 * - DP table: dp[i][a] = ways to make a with the first i coin kinds (O(n · amount) space)
 * - One row:  row i only reads row i - 1 and itself, so update one row in place (O(amount) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [4, [1, 2, 3]], expected: 4 },
  { name: 'Example 2', args: [7, [2, 4]], expected: 0 },
];

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function change(amount, coins) {
    const n = coins.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(amount + 1).fill(0));
    dp[0][0] = 1;
    for (let i = 1; i <= n; i++) {
        for (let a = 0; a <= amount; a++) {
            dp[i][a] = dp[i - 1][a];
            if (a >= coins[i - 1]) {
                dp[i][a] += dp[i][a - coins[i - 1]];
            }
        }
    }
    return dp[n][amount];
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][a] is the number of ways to make amount a with the first i coin kinds. With no coins, only 0 can be made: dp[0][0] = 1. ' +
    'For coin kind i, either use none of it (dp[i - 1][a]) or use at least one: take one coin off and count dp[i][a - coin], ' +
    'which may use more of the same coin.',
  complexity: { time: 'O(n · amount)', space: 'O(n · amount)' },
  functionName: 'change',
  code: TABLE_CODE,
  python: {
    functionName: 'change',
    code: `def change(amount: int, coins: list[int]) -> int:
    n = len(coins)
    dp = [[0] * (amount + 1) for _ in range(n + 1)]
    dp[0][0] = 1
    for i in range(1, n + 1):
        for a in range(amount + 1):
            dp[i][a] = dp[i - 1][a]
            if a >= coins[i - 1]:
                dp[i][a] += dp[i][a - coins[i - 1]]
    return dp[n][amount]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 13],
    watch: ['i', 'a', 'coins[i - 1]', 'dp[i][a]'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'a', 'coins[i - 1]', 'dp[i][a]'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[][] | undefined;
    const coins = v.coins as number[];
    const i = v.i as number | undefined;
    const a = v.a as number | undefined;
    const amount = v.amount as number;
    const none = ctx.line === lineOf(TABLE_CODE, 'dp[i][a] = dp[i - 1][a]');
    const some = ctx.line === lineOf(TABLE_CODE, 'dp[i][a] +=');
    const reads: [number, number][] = none ? [[i! - 1, a!]] : some ? [[i!, a! - coins[i! - 1]]] : [];
    let message: Visual['message'];
    if (none) message = { text: `Without coin ${coins[i! - 1]}: ${dp![i! - 1][a!]} ways`, tone: 'info' };
    if (some) message = { text: `With at least one ${coins[i! - 1]}: add the ways to make ${a! - coins[i! - 1]}, ${dp![i!][a! - coins[i! - 1]]}`, tone: 'info' };
    const c = array('coins', coins);
    pointer(c, 'coin', i !== undefined && i <= coins.length ? i - 1 : undefined, 'orange');
    lift(c, i !== undefined && i <= coins.length ? i - 1 : undefined);
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp (row i: first i coin kinds; column: amount 0..' + amount + ')', {
          at: i !== undefined && a !== undefined && i < dp.length && a <= amount ? [i, a] : undefined,
          atName: 'i,a',
          reads,
          dim: (r, cc) => i !== undefined && (r > i || (r === i && a !== undefined && cc > a)),
        })
      : undefined;
    return visual(ctx, [c, g], message);
  },
};

// ════════════════════════════ Solution 2: One row ════════════════════════════
const ROW_CODE = `function change(amount, coins) {
    const dp = new Array(amount + 1).fill(0);
    dp[0] = 1;
    for (const coin of coins) {
        for (let a = coin; a <= amount; a++) {
            dp[a] += dp[a - coin];
        }
    }
    return dp[amount];
}`;

const oneRow: SolutionSource = {
  name: 'One row',
  approach:
    'Keep one row: dp[a] is the ways to make a with the coins handled so far. For a new coin, walk a upward from coin and add dp[a - coin]. ' +
    'dp[a] still holds the count without this coin; dp[a - coin] was already updated, so it may use this coin again. ' +
    'Looping over coins outside counts combinations, not orders.',
  complexity: { time: 'O(n · amount)', space: 'O(amount)' },
  functionName: 'change',
  code: ROW_CODE,
  python: {
    functionName: 'change',
    code: `def change(amount: int, coins: list[int]) -> int:
    dp = [0] * (amount + 1)
    dp[0] = 1
    for coin in coins:
        for a in range(coin, amount + 1):
            dp[a] += dp[a - coin]
    return dp[amount]`,
    lines: [1, 2, 3, 4, 5, 6, 9],
    watch: ['coin', 'a', 'dp[a - coin] if a >= coin else None', 'dp'],
    iterationColumns: ['coin', 'dp'],
  },
  watch: ['coin', 'a', 'dp[a - coin]', 'dp'],
  iterationColumns: ['coin', 'dp'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[] | undefined;
    const coin = v.coin as number | undefined;
    const a = v.a as number | undefined;
    const amount = v.amount as number;
    const adding = ctx.line === lineOf(ROW_CODE, 'dp[a] +=');
    let message: Visual['message'];
    if (adding && dp) message = { text: `Amount ${a}: ${dp[a!]} ways without another ${coin}, plus ${dp[a! - coin!]} ways for ${a! - coin!}`, tone: 'info' };
    const c = array('coins', v.coins as Value[]);
    const k = ctx.loop?.line === lineOf(ROW_CODE, 'for (const coin') ? ctx.loop.index : undefined;
    pointer(c, 'coin', k, 'orange');
    lift(c, k);
    const row = dp ? dpRow('dp-row', dp, 'dp (ways to make each amount)', { at: a !== undefined && a <= amount ? a : undefined, atName: 'a', reads: adding ? [a! - coin!] : [] }) : undefined;
    return visual(ctx, [c, row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const coinChangeIi = defineProblem({
  id: 'coin-change-ii',
  title: 'Coin Change II',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/coin-change-ii',
  description:
    'You are given an integer amount and an array coins of distinct coin values. Return the number of combinations of coins that add up to amount. ' +
    'You may use each coin any number of times. Combinations that differ only in order count once.',
  solutions: [table, oneRow],
});
