import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Best Time to Buy and Sell Stock (NeetCode 150 · Sliding Window)
 * Buy on one day, sell on a later day. Two solutions:
 * - Brute force:    try every (buy, sell) pair (O(n²))
 * - Sliding window: l is the cheapest day so far, r walks forward as the sell day (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[10, 1, 5, 6, 7, 1]], expected: 6 },
  { name: 'Example 2', args: [[10, 8, 7, 5, 2]], expected: 0 },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach: 'Try every buy day i and every later sell day j. The profit is prices[j] - prices[i]. Keep the best, or 0 if every trade loses money.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'maxProfit',
  code: `function maxProfit(prices) {
    let best = 0;
    for (let i = 0; i < prices.length; i++) {
        for (let j = i + 1; j < prices.length; j++) {
            best = Math.max(best, prices[j] - prices[i]);
        }
    }
    return best;
}`,
  python: {
    functionName: 'max_profit',
    code: `def max_profit(prices: list[int]) -> int:
    best = 0
    for i in range(len(prices)):
        for j in range(i + 1, len(prices)):
            best = max(best, prices[j] - prices[i])
    return best`,
    lines: [1, 2, 3, 4, 5, 8],
    watch: ['prices[i]', 'prices[j]', 'prices[j] - prices[i]', 'best'],
    iterationColumns: ['i', 'prices[i]', 'best'],
  },
  watch: ['prices[i]', 'prices[j]', 'prices[j] - prices[i]', 'best'],
  iterationColumns: ['i', 'prices[i]', 'best'],
  cases: CASES,
  visualize(ctx) {
    const prices = ctx.vars.prices as number[];
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const a = array('prices', prices);
    pointer(a, 'buy i', i, 'blue');
    pointer(a, 'sell j', j, 'orange');
    let message: Visual['message'];
    if (i !== undefined && j !== undefined && j < prices.length && ctx.line === 5) {
      const profit = prices[j] - prices[i];
      const state = profit > 0 ? 'match' : 'mismatch';
      mark(a, [
        [i, state],
        [j, state],
      ]);
      lift(a, i, j);
      message = { text: `${prices[j]} - ${prices[i]} = ${profit}`, tone: profit > (ctx.vars.best as number) ? 'success' : 'info' };
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Sliding window ════════════════════════════
const slidingWindow: SolutionSource = {
  name: 'Sliding window',
  approach:
    'Keep l on the cheapest day seen so far, and move r forward as the sell day. ' +
    'If prices[r] is lower than prices[l], a cheaper buy day was found, so jump l to r. ' +
    'Otherwise, selling at r gives prices[r] - prices[l]. Keep the best. One pass.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'maxProfit',
  code: `function maxProfit(prices) {
    let l = 0;
    let best = 0;
    for (let r = 1; r < prices.length; r++) {
        if (prices[r] < prices[l]) {
            l = r;
        } else {
            best = Math.max(best, prices[r] - prices[l]);
        }
    }
    return best;
}`,
  python: {
    functionName: 'max_profit',
    code: `def max_profit(prices: list[int]) -> int:
    l = 0
    best = 0
    for r in range(1, len(prices)):
        if prices[r] < prices[l]:
            l = r
        else:
            best = max(best, prices[r] - prices[l])
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 11],
    watch: ['prices[l]', 'prices[r]', 'prices[r] - prices[l]', 'best'],
    iterationColumns: ['r', 'prices[r]', 'l', 'best'],
  },
  watch: ['prices[l]', 'prices[r]', 'prices[r] - prices[l]', 'best'],
  iterationColumns: ['r', 'prices[r]', 'l', 'best'],
  cases: CASES,
  visualize(ctx) {
    const prices = ctx.vars.prices as number[];
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const a = array('prices', prices);
    pointer(a, 'l (buy)', l, 'blue');
    pointer(a, 'r (sell)', r, 'orange');
    let message: Visual['message'];
    if (l !== undefined && r !== undefined && r < prices.length) {
      mark(a, [...range(l + 1, r, 'active'), [l, 'compare'], [r, 'compare']]);
      lift(a, l, r);
      if (ctx.line === 5 && ctx.kind === 'test') {
        message = ctx.cond
          ? { text: `${prices[r]} < ${prices[l]}: cheaper day, buy here instead`, tone: 'warning' }
          : { text: `Sell at ${prices[r]}: profit ${prices[r] - prices[l]}`, tone: 'info' };
      }
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const bestTimeToBuyAndSellStock = defineProblem({
  id: 'best-time-to-buy-and-sell-stock',
  title: 'Best Time to Buy and Sell Stock',
  difficulty: 'Easy',
  category: 'Sliding Window',
  url: 'https://neetcode.io/problems/buy-and-sell-crypto',
  description:
    'You are given an integer array prices where prices[i] is the price of a coin on the ith day. ' +
    'You may choose a single day to buy one coin and a different day in the future to sell it. ' +
    'Return the maximum profit you can achieve. You may choose not to make any transactions, in which case the profit is 0.',
  solutions: [bruteForce, slidingWindow],
});
