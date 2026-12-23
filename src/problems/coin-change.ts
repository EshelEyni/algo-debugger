import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Coin Change (NeetCode 150 · 1-D Dynamic Programming)
 * The fewest coins that add up to amount (each coin can be used any number of times), or -1.
 *
 * Two solutions:
 * - DP array:     dp[a] = the fewest coins for amount a = 1 + the best dp[a - coin] (O(amount · coins))
 * - BFS by count: level k holds every amount that k coins can make; the first level that holds amount wins
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 5, 10], 12], expected: 3 },
  { name: 'Example 2', args: [[2], 3], expected: -1 },
  { name: 'Example 3', args: [[1], 0], expected: 0 },
];

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const DP_CODE = `function coinChange(coins, amount) {
    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    for (let a = 1; a <= amount; a++) {
        for (const coin of coins) {
            if (coin <= a && dp[a - coin] + 1 < dp[a]) {
                dp[a] = dp[a - coin] + 1;
            }
        }
    }
    return dp[amount] === Infinity ? -1 : dp[amount];
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[a] is the fewest coins that make amount a (∞ if none). dp[0] = 0. For each amount a, try each coin as the last coin: ' +
    'the rest, a - coin, needs dp[a - coin] coins, so this way uses dp[a - coin] + 1. Keep the smallest. The answer is dp[amount].',
  complexity: { time: 'O(amount · coins)', space: 'O(amount)' },
  functionName: 'coinChange',
  code: DP_CODE,
  python: {
    functionName: 'coin_change',
    code: `def coin_change(coins: list[int], amount: int) -> int:
    dp = [float("inf")] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a and dp[a - coin] + 1 < dp[a]:
                dp[a] = dp[a - coin] + 1
    return dp[amount] if dp[amount] != float("inf") else -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 11],
    watch: ['a', 'coin', 'dp[a - coin] + 1 if coin <= a else None', 'dp[a]'],
    iterationColumns: ['a', 'dp[a]'],
  },
  watch: ['a', 'coin', 'dp[a - coin] + 1', 'dp[a]'],
  iterationColumns: ['a', 'dp[a]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[] | undefined;
    const a = v.a as number | undefined;
    const coin = v.coin as number | undefined;
    const testing = ctx.line === lineOf(DP_CODE, 'if (coin <= a') && ctx.kind === 'test';
    let message: Visual['message'];
    if (testing && dp) {
      const show = (x: number) => (x === Infinity ? '∞' : String(x));
      message = coin! > a!
        ? { text: `Coin ${coin} is bigger than ${a}`, tone: 'info' }
        : ctx.cond
          ? { text: `Last coin ${coin}: dp[${a! - coin!}] + 1 = ${show(dp[a! - coin!] + 1)}, better than ${show(dp[a!])}`, tone: 'success' }
          : { text: `Last coin ${coin}: dp[${a! - coin!}] + 1 = ${show(dp[a! - coin!] + 1)}, not better than ${show(dp[a!])}`, tone: 'info' };
    }
    const reads = testing && coin! <= a! ? [a! - coin!] : [];
    const row = dp ? dpRow('dp-row', dp, 'dp (fewest coins for each amount)', { at: a, atName: 'a', reads, dim: (k) => a !== undefined && k > a }) : undefined;
    const coins = array('coins', v.coins as Value[]);
    const ck = ctx.loop?.line === lineOf(DP_CODE, 'for (const coin') ? ctx.loop.index : undefined;
    pointer(coins, 'coin', ck, 'orange');
    lift(coins, ck);
    return visual(ctx, [coins, row], message);
  },
};

// ════════════════════════════ Solution 2: BFS by count ════════════════════════════
const BFS_CODE = `function coinChange(coins, amount) {
    const seen = new Set([0]);
    let queue = [0];
    let count = 0;
    while (queue.length > 0) {
        if (queue.includes(amount)) {
            return count;
        }
        const next = [];
        for (const total of queue) {
            for (const coin of coins) {
                const sum = total + coin;
                if (sum <= amount && !seen.has(sum)) {
                    seen.add(sum);
                    next.push(sum);
                }
            }
        }
        queue = next;
        count++;
    }
    return -1;
}`;

const bfs: SolutionSource = {
  name: 'BFS by count',
  approach:
    'queue holds the amounts that exactly count coins can make. Start with [0] and count = 0. If amount is in the queue, count is the answer. ' +
    'Otherwise add every coin to every total, keeping new sums up to amount. An amount seen before was reached with fewer coins, so skip it. ' +
    'If the queue empties, amount cannot be made.',
  complexity: { time: 'O(amount · coins)', space: 'O(amount)' },
  functionName: 'coinChange',
  code: BFS_CODE,
  python: {
    functionName: 'coin_change',
    code: `def coin_change(coins: list[int], amount: int) -> int:
    seen = {0}
    queue = [0]
    count = 0
    while queue:
        if amount in queue:
            return count
        next_queue = []
        for total in queue:
            for coin in coins:
                new_total = total + coin
                if new_total <= amount and new_total not in seen:
                    seen.add(new_total)
                    next_queue.append(new_total)
        queue = next_queue
        count += 1
    return -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 19, 20, 22],
    vars: { next_queue: 'next', new_total: 'sum' },
    watch: ['count', 'total', 'coin', 'new_total'],
    iterationColumns: ['count', 'queue'],
  },
  watch: ['count', 'total', 'coin', 'sum'],
  iterationColumns: ['count', 'queue'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const amount = v.amount as number;
    const seen = (v.seen as Set<number> | undefined) ?? new Set<number>();
    const queue = (v.queue as number[] | undefined) ?? [];
    const next = (v.next as number[] | undefined) ?? [];
    const row = array('amounts', Array.from({ length: amount + 1 }, (_, k) => k), `amounts 0..${amount} (yellow: made with ${v.count ?? 0} coins; green: with one more; faded: seen earlier)`);
    if (amount >= 10) row.compact = true;
    mark(row, [...[...seen].map((k) => [k, 'done'] as [number, 'done']), ...queue.map((k) => [k, 'compare'] as [number, 'compare']), ...next.map((k) => [k, 'match'] as [number, 'match'])]);
    pointer(row, 'total', v.total as number | undefined, 'blue');
    const sum = v.sum as number | undefined;
    if (sum !== undefined && sum <= amount) pointer(row, 'sum', sum, 'orange');
    pointer(row, 'amount', amount, 'pink');
    let message: Visual['message'];
    if (ctx.line === lineOf(BFS_CODE, 'if (sum <= amount') && ctx.kind === 'test') {
      message = sum! > amount ? { text: `${v.total} + ${v.coin} = ${sum} is more than ${amount}`, tone: 'info' } : ctx.cond ? { text: `${v.total} + ${v.coin} = ${sum}: new, made with ${(v.count as number) + 1} coins`, tone: 'success' } : { text: `${sum} was already made with fewer coins`, tone: 'info' };
    }
    if (ctx.line === lineOf(BFS_CODE, 'return count')) message = { text: `${amount} is made with ${v.count} coins`, tone: 'success' };
    return visual(ctx, [array('coins', v.coins as Value[]), row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const coinChange = defineProblem({
  id: 'coin-change',
  title: 'Coin Change',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/coin-change',
  description:
    'You are given an integer array coins of coin values and an integer amount. Return the fewest coins that add up to amount, ' +
    'or -1 if no combination works. You may use each coin any number of times.',
  solutions: [dpArray, bfs],
});
