import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpTable, lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Edit Distance (NeetCode 150 · 2-D Dynamic Programming)
 * dp[i][j] = the fewest edits that turn word1's first i letters into word2's first j letters.
 * Matching last letters cost nothing. Otherwise the last edit is an insert, a delete or a replace.
 *
 * Two solutions:
 * - DP table: the whole (m + 1) × (n + 1) table (O(m · n) space)
 * - Two rows: each row only reads the row above and itself, so keep prev and cur (O(n) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['monkeys', 'money'], expected: 2 },
  { name: 'Example 2', args: ['neatcdee', 'neetcode'], expected: 3 },
];

/** Both words, with the letters i - 1 and j - 1 compared. */
function words(ctx: StepContext, testLine: number) {
  const v = ctx.vars;
  const w1 = v.word1 as string;
  const w2 = v.word2 as string;
  const i = v.i as number | undefined;
  const j = v.j as number | undefined;
  const a = array('word1-letters', w1.split(''), 'word1 (rows)');
  const b = array('word2-letters', w2.split(''), 'word2 (columns)');
  const ok = i !== undefined && j !== undefined && i >= 1 && j >= 1 && i <= w1.length && j <= w2.length;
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
      ? { text: `Both end with "${w1[i - 1]}": no edit needed, same as without them`, tone: 'success' }
      : { text: `"${w1[i - 1]}" ≠ "${w2[j - 1]}": 1 + the cheapest of delete (above), insert (left), replace (diagonal)`, tone: 'info' };
  }
  return { a, b, message };
}

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function minDistance(word1, word2) {
    const m = word1.length;
    const n = word2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) {
        dp[i][0] = i;
    }
    for (let j = 0; j <= n; j++) {
        dp[0][j] = j;
    }
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (word1[i - 1] === word2[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
            }
        }
    }
    return dp[m][n];
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][j] is the fewest edits that turn word1\'s first i letters into word2\'s first j letters. Turning i letters into none takes i deletes; ' +
    'none into j letters takes j inserts. If the last letters match, dp[i][j] = dp[i - 1][j - 1]. Otherwise the last edit is: ' +
    'delete word1[i - 1] (dp[i - 1][j]), insert word2[j - 1] (dp[i][j - 1]), or replace one with the other (dp[i - 1][j - 1]). Take 1 + the cheapest.',
  complexity: { time: 'O(m · n)', space: 'O(m · n)' },
  functionName: 'minDistance',
  code: TABLE_CODE,
  python: {
    functionName: 'min_distance',
    code: `def min_distance(word1: str, word2: str) -> int:
    m = len(word1)
    n = len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13, 14, 15, 16, 20],
    watch: ['i', 'j', 'word1[i - 1]', 'word2[j - 1]', 'dp[i][j]'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'j', 'word1[i - 1]', 'word2[j - 1]', 'dp[i][j]'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[][] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const { a, b, message } = words(ctx, lineOf(TABLE_CODE, 'if (word1[i - 1]'));
    const same = ctx.line === lineOf(TABLE_CODE, 'dp[i][j] = dp[i - 1][j - 1]');
    const edit = ctx.line === lineOf(TABLE_CODE, 'dp[i][j] = 1 + Math.min');
    const reads: [number, number][] = same ? [[i! - 1, j! - 1]] : edit ? [[i! - 1, j!], [i!, j! - 1], [i! - 1, j! - 1]] : [];
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp (row i: first i letters of word1; column j: first j of word2)', {
          at: i !== undefined && j !== undefined && i < dp.length && j < dp[0].length ? [i, j] : undefined,
          atName: 'i,j',
          reads,
        })
      : undefined;
    return visual(ctx, [a, b, g], message);
  },
};

// ════════════════════════════ Solution 2: Two rows ════════════════════════════
const ROWS_CODE = `function minDistance(word1, word2) {
    const n = word2.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= word1.length; i++) {
        const cur = new Array(n + 1).fill(0);
        cur[0] = i;
        for (let j = 1; j <= n; j++) {
            if (word1[i - 1] === word2[j - 1]) {
                cur[j] = prev[j - 1];
            } else {
                cur[j] = 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);
            }
        }
        prev = cur;
    }
    return prev[n];
}`;

const twoRows: SolutionSource = {
  name: 'Two rows',
  approach:
    'Row i only reads row i - 1 and itself. Keep prev (row i - 1, starting as 0, 1, 2, ...) and build cur (row i), whose first cell is i. ' +
    'The rules are the same; then cur becomes prev.',
  complexity: { time: 'O(m · n)', space: 'O(n)' },
  functionName: 'minDistance',
  code: ROWS_CODE,
  python: {
    functionName: 'min_distance',
    code: `def min_distance(word1: str, word2: str) -> int:
    n = len(word2)
    prev = list(range(n + 1))
    for i in range(1, len(word1) + 1):
        cur = [i] + [0] * n
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[n]`,
    lines: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 14, 16],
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
    const { a, b, message } = words(ctx, lineOf(ROWS_CODE, 'if (word1[i - 1]'));
    const same = ctx.line === lineOf(ROWS_CODE, 'cur[j] = prev[j - 1]');
    const edit = ctx.line === lineOf(ROWS_CODE, 'cur[j] = 1 + Math.min');
    const reads: [number, number][] = same ? [[0, j! - 1]] : edit ? [[0, j!], [1, j! - 1], [0, j! - 1]] : [];
    const rows = prev ? (cur ? [prev, cur] : [prev]) : undefined;
    const g = rows
      ? dpTable('rows-table', rows as Value[][], cur ? 'prev (row i - 1) and cur (row i)' : 'prev', {
          at: cur && j !== undefined && j < cur.length ? [1, j] : undefined,
          atName: 'j',
          reads,
        })
      : undefined;
    return visual(ctx, [a, b, g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const editDistance = defineProblem({
  id: 'edit-distance',
  title: 'Edit Distance',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/edit-distance',
  description:
    'You are given two strings word1 and word2. Return the fewest operations needed to turn word1 into word2. ' +
    'The operations are: insert a letter, delete a letter, or replace a letter.',
  solutions: [table, twoRows],
});
