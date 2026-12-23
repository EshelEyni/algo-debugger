import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, dpTable, lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Distinct Subsequences (NeetCode 150 · 2-D Dynamic Programming)
 * dp[i][j] = the number of ways to pick t's first j letters, in order, from s's first i letters.
 * s's letter i - 1 is skipped (dp[i - 1][j]), or, if it equals t[j - 1], used as t's last letter (dp[i - 1][j - 1]).
 *
 * Two solutions:
 * - DP table: the whole (m + 1) × (n + 1) table (O(m · n) space)
 * - One row:  walk j downward so dp[j - 1] still holds the previous row (O(n) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['caaat', 'cat'], expected: 3 },
  { name: 'Example 2', args: ['xxyxy', 'xy'], expected: 5 },
];

/** s and t, with s's letter si and t's letter tj compared. */
function strings(ctx: StepContext, si: number | undefined, tj: number | undefined, testLine: number) {
  const v = ctx.vars;
  const s = v.s as string;
  const t = v.t as string;
  const a = array('s-letters', s.split(''), 's');
  const b = array('t-letters', t.split(''), 't');
  const ok = si !== undefined && tj !== undefined && si >= 0 && si < s.length && tj >= 0 && tj < t.length;
  if (ok) {
    pointer(a, 'i - 1', si, 'blue');
    pointer(b, 'j - 1', tj, 'orange');
  }
  let message: Visual['message'];
  if (ok && ctx.line === testLine && ctx.kind === 'test') {
    const st = ctx.cond ? 'match' : 'mismatch';
    mark(a, [[si, st]]);
    mark(b, [[tj, st]]);
    lift(a, si);
    lift(b, tj);
    message = ctx.cond ? { text: `"${s[si]}" matches t's letter ${tj}: also count the ways that use it`, tone: 'success' } : { text: `"${s[si]}" ≠ "${t[tj]}": only the ways that skip it`, tone: 'info' };
  }
  return { a, b, message };
}

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function numDistinct(s, t) {
    const m = s.length;
    const n = t.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) {
        dp[i][0] = 1;
    }
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] = dp[i - 1][j];
            if (s[i - 1] === t[j - 1]) {
                dp[i][j] += dp[i - 1][j - 1];
            }
        }
    }
    return dp[m][n];
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][j] is the number of ways to find t\'s first j letters, in order, among s\'s first i letters. An empty t is found once: dp[i][0] = 1. ' +
    'Each way either skips s[i - 1] (dp[i - 1][j] ways) or, when s[i - 1] === t[j - 1], uses it as t\'s last letter (dp[i - 1][j - 1] ways).',
  complexity: { time: 'O(m · n)', space: 'O(m · n)' },
  functionName: 'numDistinct',
  code: TABLE_CODE,
  python: {
    functionName: 'num_distinct',
    approach:
      'dp[i][j] is the number of ways to find t\'s first j letters, in order, among s\'s first i letters. An empty t is found once: dp[i][0] = 1. ' +
      'Each way either skips s[i - 1] (dp[i - 1][j] ways) or, when s[i - 1] == t[j - 1], uses it as t\'s last letter (dp[i - 1][j - 1] ways).',
    code: `def num_distinct(s: str, t: str) -> int:
    m = len(s)
    n = len(t)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = 1
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            dp[i][j] = dp[i - 1][j]
            if s[i - 1] == t[j - 1]:
                dp[i][j] += dp[i - 1][j - 1]
    return dp[m][n]`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 16],
    watch: ['i', 'j', 's[i - 1]', 't[j - 1]', 'dp[i][j]'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'j', 's[i - 1]', 't[j - 1]', 'dp[i][j]'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[][] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const { a, b, message } = strings(ctx, i !== undefined ? i - 1 : undefined, j !== undefined ? j - 1 : undefined, lineOf(TABLE_CODE, 'if (s[i - 1] === t[j - 1])'));
    const skip = ctx.line === lineOf(TABLE_CODE, 'dp[i][j] = dp[i - 1][j]');
    const use = ctx.line === lineOf(TABLE_CODE, 'dp[i][j] +=');
    const reads: [number, number][] = skip ? [[i! - 1, j!]] : use ? [[i! - 1, j! - 1]] : [];
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp (row i: first i letters of s; column j: first j of t)', {
          at: i !== undefined && j !== undefined && i < dp.length && j < dp[0].length ? [i, j] : undefined,
          atName: 'i,j',
          reads,
        })
      : undefined;
    return visual(ctx, [a, b, g], message);
  },
};

// ════════════════════════════ Solution 2: One row ════════════════════════════
const ROW_CODE = `function numDistinct(s, t) {
    const n = t.length;
    const dp = new Array(n + 1).fill(0);
    dp[0] = 1;
    for (const ch of s) {
        for (let j = n; j >= 1; j--) {
            if (ch === t[j - 1]) {
                dp[j] += dp[j - 1];
            }
        }
    }
    return dp[n];
}`;

const oneRow: SolutionSource = {
  name: 'One row',
  approach:
    'Keep one row: dp[j] is the ways to find t\'s first j letters in the part of s seen so far. For each letter ch of s, ' +
    'walk j from n down to 1. If ch === t[j - 1], add dp[j - 1]. Going down means dp[j - 1] is not yet updated for ch, so ch is used once.',
  complexity: { time: 'O(m · n)', space: 'O(n)' },
  functionName: 'numDistinct',
  code: ROW_CODE,
  python: {
    functionName: 'num_distinct',
    approach:
      'Keep one row: dp[j] is the ways to find t\'s first j letters in the part of s seen so far. For each letter ch of s, ' +
      'walk j from n down to 1. If ch == t[j - 1], add dp[j - 1]. Going down means dp[j - 1] is not yet updated for ch, so ch is used once. ' +
      'range(n, 0, -1) counts down from n to 1: the end, 0, is left out.',
    code: `def num_distinct(s: str, t: str) -> int:
    n = len(t)
    dp = [0] * (n + 1)
    dp[0] = 1
    for ch in s:
        for j in range(n, 0, -1):
            if ch == t[j - 1]:
                dp[j] += dp[j - 1]
    return dp[n]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 12],
    watch: ['ch', 'j', 'dp'],
    iterationColumns: ['ch', 'dp'],
  },
  watch: ['ch', 'j', 'dp'],
  iterationColumns: ['ch', 'dp'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[] | undefined;
    const j = v.j as number | undefined;
    const k = ctx.loop?.line === lineOf(ROW_CODE, 'for (const ch') ? ctx.loop.index : undefined;
    const { a, b, message } = strings(ctx, k, j !== undefined ? j - 1 : undefined, lineOf(ROW_CODE, 'if (ch === t[j - 1])'));
    const adding = ctx.line === lineOf(ROW_CODE, 'dp[j] +=');
    const row = dp ? dpRow('dp-row', dp, 'dp (ways to find t\'s first j letters)', { at: j !== undefined && j >= 1 ? j : undefined, atName: 'j', reads: adding ? [j! - 1] : [] }) : undefined;
    return visual(ctx, [a, b, row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const distinctSubsequences = defineProblem({
  id: 'distinct-subsequences',
  title: 'Distinct Subsequences',
  difficulty: 'Hard',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/count-subsequences',
  description:
    'You are given two strings s and t. Return the number of distinct subsequences of s that equal t. ' +
    'A subsequence keeps the order of the letters but may leave some out.',
  solutions: [table, oneRow],
});
