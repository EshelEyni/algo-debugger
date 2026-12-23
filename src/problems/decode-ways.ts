import type { SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf, windowRow } from './dp';
import { array, lift, mark, visual } from './draw';

/*
 * Decode Ways (NeetCode 150 · 1-D Dynamic Programming)
 * "A" = 1 ... "Z" = 26. The last code of a decoding is one digit (1-9) or two digits (10-26).
 * So ways(first i digits) = ways(i - 1) if the last digit is 1-9, plus ways(i - 2) if the last two digits are 10-26.
 *
 * Two solutions:
 * - DP array:      dp[i] = the number of decodings of the first i digits (O(n) space)
 * - Two variables: keep only dp[i - 1] and dp[i - 2] (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['12'], expected: 2 },
  { name: 'Example 2', args: ['01'], expected: 0 },
  { name: 'Three digits', args: ['226'], expected: 3 },
  { name: 'Zeros', args: ['11106'], expected: 2 },
];

/** The digits, with the one-digit code (s[i-1]) or the two-digit code (s[i-2..i-1]) being tested. */
function digits(ctx: StepContext, oneLine: number, twoLine: number) {
  const v = ctx.vars;
  const s = v.s as string;
  const i = v.i as number | undefined;
  const a = array('s-digits', s.split(''), 's');
  let message: Visual['message'];
  if (i !== undefined && i <= s.length) {
    if (ctx.line === oneLine && ctx.kind === 'test') {
      mark(a, [[i - 1, ctx.cond ? 'match' : 'mismatch']]);
      lift(a, i - 1);
      message = ctx.cond ? { text: `"${s[i - 1]}" decodes alone: add the ways for the first ${i - 1} digits`, tone: 'success' } : { text: '"0" cannot be a code by itself', tone: 'warning' };
    }
    if (ctx.line === twoLine && ctx.kind === 'test' && i >= 2) {
      mark(a, [[i - 2, ctx.cond ? 'match' : 'mismatch'], [i - 1, ctx.cond ? 'match' : 'mismatch']]);
      lift(a, i - 2, i - 1);
      const two = s.slice(i - 2, i);
      message = ctx.cond ? { text: `"${two}" is 10-26: add the ways for the first ${i - 2} digits`, tone: 'success' } : { text: `"${two}" is not 10-26`, tone: 'info' };
    }
  }
  return { a, message };
}

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const ARRAY_CODE = `function numDecodings(s) {
    const n = s.length;
    const dp = new Array(n + 1).fill(0);
    dp[0] = 1;
    for (let i = 1; i <= n; i++) {
        if (s[i - 1] !== '0') {
            dp[i] += dp[i - 1];
        }
        if (i >= 2 && (s[i - 2] === '1' || (s[i - 2] === '2' && s[i - 1] <= '6'))) {
            dp[i] += dp[i - 2];
        }
    }
    return dp[n];
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[i] is the number of ways to decode the first i digits. dp[0] = 1: the empty start. The last code is one digit or two. ' +
    'If s[i - 1] is not "0", it can be the last code: add dp[i - 1]. If s[i - 2..i - 1] is 10 to 26, it can be the last code: add dp[i - 2].',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'numDecodings',
  code: ARRAY_CODE,
  python: {
    functionName: 'num_decodings',
    approach:
      'dp[i] is the number of ways to decode the first i digits. dp[0] = 1: the empty start. The last code is one digit or two. ' +
      'If s[i - 1] is not "0", it can be the last code: add dp[i - 1]. If the two digits s[i - 2:i] are 10 to 26, they can be the last code: add dp[i - 2]. ' +
      'Both strings have two digits, so Python can compare them as text: "10" <= s[i - 2:i] <= "26".',
    code: `def num_decodings(s: str) -> int:
    n = len(s)
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        if s[i - 1] != "0":
            dp[i] += dp[i - 1]
        if i >= 2 and "10" <= s[i - 2:i] <= "26":
            dp[i] += dp[i - 2]
    return dp[n]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 13],
    watch: ['i', 's[i - 1]', 'dp'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 's[i - 1]', 'dp'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[] | undefined;
    const i = v.i as number | undefined;
    const { a, message } = digits(ctx, lineOf(ARRAY_CODE, "if (s[i - 1] !== '0')"), lineOf(ARRAY_CODE, 'if (i >= 2'));
    const reads = ctx.line === lineOf(ARRAY_CODE, 'dp[i] += dp[i - 1]') ? [i! - 1] : ctx.line === lineOf(ARRAY_CODE, 'dp[i] += dp[i - 2]') ? [i! - 2] : [];
    const labels = dp?.map((_, k) => `${k}`);
    const row = dp ? dpRow('dp-row', dp, 'dp (ways to decode the first i digits)', { at: i, reads, dim: (k) => i !== undefined && k > i, labels }) : undefined;
    return visual(ctx, [a, row], message);
  },
};

// ════════════════════════════ Solution 2: Two variables ════════════════════════════
const VARS_CODE = `function numDecodings(s) {
    let before = 0;
    let cur = 1;
    for (let i = 1; i <= s.length; i++) {
        let next = 0;
        if (s[i - 1] !== '0') {
            next += cur;
        }
        if (i >= 2 && (s[i - 2] === '1' || (s[i - 2] === '2' && s[i - 1] <= '6'))) {
            next += before;
        }
        before = cur;
        cur = next;
    }
    return cur;
}`;

const twoVariables: SolutionSource = {
  name: 'Two variables',
  approach:
    'dp[i] only reads dp[i - 1] and dp[i - 2]. Keep cur = dp[i - 1] and before = dp[i - 2]. Each pass builds next = dp[i] ' +
    'from the same two rules, then shifts: before = cur, cur = next.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'numDecodings',
  code: VARS_CODE,
  python: {
    functionName: 'num_decodings',
    approach:
      'dp[i] only reads dp[i - 1] and dp[i - 2]. Keep cur = dp[i - 1] and before = dp[i - 2]. Each pass builds next_ways = dp[i] ' +
      'from the same two rules, then shifts both in one line: before, cur = cur, next_ways.',
    code: `def num_decodings(s: str) -> int:
    before = 0
    cur = 1
    for i in range(1, len(s) + 1):
        next_ways = 0
        if s[i - 1] != "0":
            next_ways += cur
        if i >= 2 and "10" <= s[i - 2:i] <= "26":
            next_ways += before
        before, cur = cur, next_ways
    return cur`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 15],
    vars: { next_ways: 'next' },
    watch: ['i', 'before', 'cur', 'next_ways'],
    iterationColumns: ['i', 'before', 'cur'],
  },
  watch: ['i', 'before', 'cur', 'next'],
  iterationColumns: ['i', 'before', 'cur'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const { a, message } = digits(ctx, lineOf(VARS_CODE, "if (s[i - 1] !== '0')"), lineOf(VARS_CODE, 'if (i >= 2'));
    const L = (t: string) => ctx.line === lineOf(VARS_CODE, t);
    const active = L('next += cur') || L('next += before') ? 'next' : L('before = cur') ? 'before' : L('cur = next') ? 'cur' : undefined;
    const w = windowRow('window', 'before = dp[i - 2], cur = dp[i - 1], next = dp[i]', [['before', v.before], ['cur', v.cur], ['next', v.next]], active);
    return visual(ctx, [a, w], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const decodeWays = defineProblem({
  id: 'decode-ways',
  title: 'Decode Ways',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/decode-ways',
  description:
    'A string of digits encodes letters: "1" is A, "2" is B, ... "26" is Z. You are given a string s of digits. ' +
    'Return the number of ways to decode it. A code cannot start with "0", so "06" is not valid.',
  solutions: [dpArray, twoVariables],
});
