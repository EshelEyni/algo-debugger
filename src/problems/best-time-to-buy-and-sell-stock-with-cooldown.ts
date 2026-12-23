import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpTable, lineOf, windowRow } from './dp';
import { array, lift, pointer, visual } from './draw';

/*
 * Best Time to Buy and Sell Stock with Cooldown (NeetCode 150 · 2-D Dynamic Programming)
 * Each day ends in one of three states: holding a stock, just sold (cooldown next day), or resting with no stock.
 * The best profit for each state on day i comes from the states on day i - 1.
 *
 * Two solutions:
 * - State table:     hold[i], sold[i], rest[i] for every day (O(n) space; a 3 × n table)
 * - Three variables: only yesterday's three values are read (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 3, 4, 0, 4]], expected: 6 },
  { name: 'Example 2', args: [[1]], expected: 0 },
  { name: 'Cooldown matters', args: [[1, 2, 3, 0, 2]], expected: 3 },
];

// ════════════════════════════ Solution 1: State table ════════════════════════════
const TABLE_CODE = `function maxProfit(prices) {
    const n = prices.length;
    const hold = new Array(n).fill(0);
    const sold = new Array(n).fill(0);
    const rest = new Array(n).fill(0);
    hold[0] = -prices[0];
    for (let i = 1; i < n; i++) {
        hold[i] = Math.max(hold[i - 1], rest[i - 1] - prices[i]);
        sold[i] = hold[i - 1] + prices[i];
        rest[i] = Math.max(rest[i - 1], sold[i - 1]);
    }
    return Math.max(sold[n - 1], rest[n - 1]);
}`;

const stateTable: SolutionSource = {
  name: 'State table',
  approach:
    'For each day, the best profit when the day ends: hold (owning a stock), sold (sold today) or rest (no stock, free to buy tomorrow). ' +
    'hold: keep yesterday\'s stock, or buy today after a rest day. sold: sell yesterday\'s stock today. rest: rest again, or cool down after selling. ' +
    'Buying needs yesterday to be rest, not sold: that is the cooldown.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'maxProfit',
  code: TABLE_CODE,
  python: {
    functionName: 'max_profit',
    code: `def max_profit(prices: list[int]) -> int:
    n = len(prices)
    hold = [0] * n
    sold = [0] * n
    rest = [0] * n
    hold[0] = -prices[0]
    for i in range(1, n):
        hold[i] = max(hold[i - 1], rest[i - 1] - prices[i])
        sold[i] = hold[i - 1] + prices[i]
        rest[i] = max(rest[i - 1], sold[i - 1])
    return max(sold[-1], rest[-1])`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12],
    watch: ['i', 'hold[i]', 'sold[i]', 'rest[i]'],
    iterationColumns: ['i', 'hold[i]', 'sold[i]', 'rest[i]'],
  },
  watch: ['i', 'hold[i]', 'sold[i]', 'rest[i]'],
  iterationColumns: ['i', 'hold[i]', 'sold[i]', 'rest[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const prices = v.prices as number[];
    const n = prices.length;
    const i = v.i as number | undefined;
    const at = i !== undefined && i < n ? i : undefined;
    const p = array('prices', prices);
    pointer(p, 'day i', at, 'orange');
    const L = (t: string) => ctx.line === lineOf(TABLE_CODE, t);
    let reads: [number, number][] = [];
    let row: number | undefined;
    let message: Visual['message'];
    const hold = v.hold as number[] | undefined;
    const sold = v.sold as number[] | undefined;
    const rest = v.rest as number[] | undefined;
    if (L('hold[i] =')) {
      row = 0;
      reads = [[0, i! - 1], [2, i! - 1]];
      message = { text: `Hold on day ${i}: keep (${hold![i! - 1]}) or buy after resting (${rest![i! - 1]} - ${prices[i!]} = ${rest![i! - 1] - prices[i!]})`, tone: 'info' };
      lift(p, i);
    }
    if (L('sold[i] =')) {
      row = 1;
      reads = [[0, i! - 1]];
      message = { text: `Sell on day ${i}: ${hold![i! - 1]} + ${prices[i!]} = ${hold![i! - 1] + prices[i!]}`, tone: 'info' };
      lift(p, i);
    }
    if (L('rest[i] =')) {
      row = 2;
      reads = [[2, i! - 1], [1, i! - 1]];
      message = { text: `Rest on day ${i}: rest again (${rest![i! - 1]}) or cool down after selling (${sold![i! - 1]})`, tone: 'info' };
    }
    const g = hold && sold && rest
      ? dpTable('states-table', [hold, sold, rest] as Value[][], 'best profit at the end of each day (rows: hold, sold, rest)', {
          at: row !== undefined ? [row, at] : undefined,
          atName: ['hold', 'sold', 'rest'][row ?? 0],
          reads,
          dim: (_r, c) => at !== undefined && c > at,
        })
      : undefined;
    return visual(ctx, [p, g], message);
  },
};

// ════════════════════════════ Solution 2: Three variables ════════════════════════════
const VARS_CODE = `function maxProfit(prices) {
    let hold = -prices[0];
    let sold = 0;
    let rest = 0;
    for (let i = 1; i < prices.length; i++) {
        const prevSold = sold;
        sold = hold + prices[i];
        hold = Math.max(hold, rest - prices[i]);
        rest = Math.max(rest, prevSold);
    }
    return Math.max(sold, rest);
}`;

const threeVariables: SolutionSource = {
  name: 'Three variables',
  approach:
    'Each day only reads the day before. Keep hold, sold and rest for yesterday, and update them in an order that still reads yesterday\'s values: ' +
    'save sold first, compute the new sold from the old hold, then hold from the old rest, then rest from the saved sold.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'maxProfit',
  code: VARS_CODE,
  python: {
    functionName: 'max_profit',
    approach:
      'Each day only reads the day before. Keep hold, sold and rest for yesterday, and update them in an order that still reads yesterday\'s values: ' +
      'save sold first, compute the new sold from the old hold, then hold from the old rest, then rest from the saved sold. ' +
      'Python can also update all three in one tuple assignment, which reads every old value first. Separate lines are easier to follow.',
    code: `def max_profit(prices: list[int]) -> int:
    hold = -prices[0]
    sold = 0
    rest = 0
    for i in range(1, len(prices)):
        prev_sold = sold
        sold = hold + prices[i]
        hold = max(hold, rest - prices[i])
        rest = max(rest, prev_sold)
    return max(sold, rest)`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11],
    vars: { prev_sold: 'prevSold' },
    watch: ['i', 'hold', 'sold', 'rest'],
    iterationColumns: ['i', 'hold', 'sold', 'rest'],
  },
  watch: ['i', 'hold', 'sold', 'rest'],
  iterationColumns: ['i', 'hold', 'sold', 'rest'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const prices = v.prices as number[];
    const i = v.i as number | undefined;
    const p = array('prices', prices);
    pointer(p, 'day i', i !== undefined && i < prices.length ? i : undefined, 'orange');
    const L = (t: string) => ctx.line === lineOf(VARS_CODE, t);
    const active = L('sold = hold') ? 'sold' : L('hold = Math.max') ? 'hold' : L('rest = Math.max') ? 'rest' : L('const prevSold') ? 'prevSold' : undefined;
    let message: Visual['message'];
    if (L('sold = hold')) message = { text: `Sell today: ${v.hold} + ${prices[i!]} = ${(v.hold as number) + prices[i!]}`, tone: 'info' };
    if (L('hold = Math.max')) message = { text: `Hold: keep (${v.hold}) or buy after resting (${v.rest} - ${prices[i!]})`, tone: 'info' };
    if (L('rest = Math.max')) message = { text: `Rest: rest again (${v.rest}) or cool down after yesterday's sale (${v.prevSold})`, tone: 'info' };
    const w = windowRow('window', 'best profit for each state', [['hold', v.hold], ['sold', v.sold], ['rest', v.rest], ['prevSold', v.prevSold]], active);
    return visual(ctx, [p, w], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const bestTimeToBuyAndSellStockWithCooldown = defineProblem({
  id: 'best-time-to-buy-and-sell-stock-with-cooldown',
  title: 'Best Time to Buy and Sell Stock with Cooldown',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/buy-and-sell-crypto-with-cooldown',
  description:
    'You are given an array prices, where prices[i] is the price of a stock on day i. You may buy and sell many times, holding at most one stock. ' +
    'After you sell, you cannot buy on the next day (a cooldown). Return the maximum profit.',
  solutions: [stateTable, threeVariables],
});
