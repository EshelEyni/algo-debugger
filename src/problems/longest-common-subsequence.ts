import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpTable, lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Longest Common Subsequence (NeetCode 150 · 2-D Dynamic Programming)
 * dp[i][j] = the LCS of the first i letters of text1 and the first j letters of text2.
 * If the last letters match, they end the LCS: dp[i-1][j-1] + 1. If not, drop one of them: max(dp[i-1][j], dp[i][j-1]).
 *
 * Two solutions:
 * - DP table: the whole (m + 1) × (n + 1) table (O(m · n) space)
 * - Two rows: each row only reads the row above, so keep prev and cur (O(n) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['cat', 'crabt'], expected: 3 },
  { name: 'Example 2', args: ['abcd', 'abcd'], expected: 4 },
  { name: 'Example 3', args: ['abcd', 'efgh'], expected: 0 },
];

/** Both texts, with the letters i - 1 and j - 1 being compared. */
function texts(ctx: StepContext, testLine: number) {
  const v = ctx.vars;
  const t1 = v.text1 as string;
  const t2 = v.text2 as string;
  const i = v.i as number | undefined;
  const j = v.j as number | undefined;
  const a = array('text1-letters', t1.split(''), 'text1 (rows)');
  const b = array('text2-letters', t2.split(''), 'text2 (columns)');
  const ok = i !== undefined && j !== undefined && i <= t1.length && j <= t2.length && j >= 1;
  if (ok) {
    pointer(a, 'i - 1', i - 1, 'blue');
    pointer(b, 'j - 1', j - 1, 'orange');
  }
  let message: Visual['message'];
  if (ok && ctx.line === testLine && ctx.kind === 'test') {
    const st = ctx.cond ? 'match' : 'mismatch';
    mark(a, [[i - 1, st]]);
    mark(b, [[j - 1, st]]);
    lift(a, i - 1);
    lift(b, j - 1);
    message = ctx.cond
      ? { text: `Both end with "${t1[i - 1]}": it extends the LCS of the shorter prefixes`, tone: 'success' }
      : { text: `"${t1[i - 1]}" ≠ "${t2[j - 1]}": drop one letter and keep the better LCS`, tone: 'info' };
  }
  return { a, b, message };
}

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function longestCommonSubsequence(text1, text2) {
    const m = text1.length;
    const n = text2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (text1[i - 1] === text2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][j] is the LCS length of text1\'s first i letters and text2\'s first j letters. Row 0 and column 0 are 0 (an empty prefix). ' +
    'If text1[i - 1] === text2[j - 1], that letter ends the LCS: dp[i - 1][j - 1] + 1. Otherwise one of the two last letters is not used: ' +
    'max(dp[i - 1][j], dp[i][j - 1]).',
  complexity: { time: 'O(m · n)', space: 'O(m · n)' },
  functionName: 'longestCommonSubsequence',
  code: TABLE_CODE,
  python: {
    functionName: 'longest_common_subsequence',
    approach:
      'dp[i][j] is the LCS length of text1\'s first i letters and text2\'s first j letters. Row 0 and column 0 are 0 (an empty prefix). ' +
      'If text1[i - 1] == text2[j - 1], that letter ends the LCS: dp[i - 1][j - 1] + 1. Otherwise one of the two last letters is not used: ' +
      'max(dp[i - 1][j], dp[i][j - 1]). Build the table with a comprehension: [[0] * (n + 1)] * (m + 1) would repeat one and the same row.',
    code: `def longest_common_subsequence(text1: str, text2: str) -> int:
    m = len(text1)
    n = len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14],
    watch: ['i', 'j', 'text1[i - 1]', 'text2[j - 1]'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'j', 'text1[i - 1]', 'text2[j - 1]'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[][] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const { a, b, message } = texts(ctx, lineOf(TABLE_CODE, 'if (text1[i - 1]'));
    const match = ctx.line === lineOf(TABLE_CODE, 'dp[i - 1][j - 1] + 1');
    const skip = ctx.line === lineOf(TABLE_CODE, 'Math.max(dp[i - 1][j]');
    const reads: [number, number][] = match ? [[i! - 1, j! - 1]] : skip ? [[i! - 1, j!], [i!, j! - 1]] : [];
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp (row i: first i letters of text1; column j: first j of text2)', {
          at: i !== undefined && j !== undefined && i < dp.length && j < dp[0].length ? [i, j] : undefined,
          atName: 'i,j',
          reads,
          dim: (r, c) => r === 0 || c === 0,
        })
      : undefined;
    return visual(ctx, [a, b, g], message);
  },
};

// ════════════════════════════ Solution 2: Two rows ════════════════════════════
const ROWS_CODE = `function longestCommonSubsequence(text1, text2) {
    const n = text2.length;
    let prev = new Array(n + 1).fill(0);
    for (let i = 1; i <= text1.length; i++) {
        const cur = new Array(n + 1).fill(0);
        for (let j = 1; j <= n; j++) {
            if (text1[i - 1] === text2[j - 1]) {
                cur[j] = prev[j - 1] + 1;
            } else {
                cur[j] = Math.max(prev[j], cur[j - 1]);
            }
        }
        prev = cur;
    }
    return prev[n];
}`;

const twoRows: SolutionSource = {
  name: 'Two rows',
  approach:
    'Row i only reads row i - 1 and itself. So keep prev (row i - 1) and build cur (row i) with the same rules. ' +
    'After each row, cur becomes prev.',
  complexity: { time: 'O(m · n)', space: 'O(n)' },
  functionName: 'longestCommonSubsequence',
  code: ROWS_CODE,
  python: {
    functionName: 'longest_common_subsequence',
    code: `def longest_common_subsequence(text1: str, text2: str) -> int:
    n = len(text2)
    prev = [0] * (n + 1)
    for i in range(1, len(text1) + 1):
        cur = [0] * (n + 1)
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                cur[j] = prev[j - 1] + 1
            else:
                cur[j] = max(prev[j], cur[j - 1])
        prev = cur
    return prev[n]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 15],
    watch: ['i', 'j', 'prev', 'cur'],
    iterationColumns: ['i', 'prev'],
  },
  watch: ['i', 'j', 'prev', 'cur'],
  iterationColumns: ['i', 'prev'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const prev = v.prev as number[] | undefined;
    const cur = v.cur as number[] | undefined;
    const j = v.j as number | undefined;
    const { a, b, message } = texts(ctx, lineOf(ROWS_CODE, 'if (text1[i - 1]'));
    const match = ctx.line === lineOf(ROWS_CODE, 'prev[j - 1] + 1');
    const skip = ctx.line === lineOf(ROWS_CODE, 'Math.max(prev[j]');
    const reads: [number, number][] = match ? [[0, j! - 1]] : skip ? [[0, j!], [1, j! - 1]] : [];
    const rows = prev ? (cur ? [prev, cur] : [prev]) : undefined;
    const g = rows
      ? dpTable('rows-table', rows as Value[][], cur ? 'prev (row i - 1) and cur (row i)' : 'prev', {
          at: cur && j !== undefined && j < cur.length ? [1, j] : undefined,
          atName: 'j',
          reads,
          dim: (_r, c) => c === 0,
        })
      : undefined;
    return visual(ctx, [a, b, g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const longestCommonSubsequence = defineProblem({
  id: 'longest-common-subsequence',
  title: 'Longest Common Subsequence',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/longest-common-subsequence',
  description:
    'You are given two strings text1 and text2. Return the length of their longest common subsequence, or 0 if there is none. ' +
    'A subsequence keeps the order of the letters but may leave some out.',
  solutions: [table, twoRows],
});
