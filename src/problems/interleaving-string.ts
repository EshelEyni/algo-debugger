import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, dpTable, lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Interleaving String (NeetCode 150 · 2-D Dynamic Programming)
 * dp[i][j] says if the first i letters of s1 and the first j of s2 can form the first i + j letters of s3.
 * The last letter s3[i + j - 1] came from s1 (then dp[i - 1][j] must hold) or from s2 (then dp[i][j - 1] must hold).
 *
 * Two solutions:
 * - DP table: the whole (m + 1) × (n + 1) table (O(m · n) space)
 * - One row:  row i only reads row i - 1 at the same column and row i to the left (O(n) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['aaaa', 'bbbb', 'aabbbbaa'], expected: true },
  { name: 'Example 2', args: ['abc', 'xyz', 'abxzcy'], expected: false },
  { name: 'Mixed letters', args: ['aabcc', 'dbbca', 'aadbbcbcac'], expected: true },
];

const tf = (x: Value) => (x ? 'T' : 'F');

/** The three strings, with the parts already used and the next letter of s3. */
function strings(ctx: StepContext) {
  const v = ctx.vars;
  const s1 = v.s1 as string;
  const s2 = v.s2 as string;
  const s3 = v.s3 as string;
  const i = v.i as number | undefined;
  const j = v.j as number | undefined;
  const a = array('s1-letters', s1.split(''), 's1 (rows)');
  const b = array('s2-letters', s2.split(''), 's2 (columns)');
  const c = array('s3-letters', s3.split(''), 's3');
  if (i !== undefined && j !== undefined && i <= s1.length && j <= s2.length) {
    mark(a, range(0, i, 'done'));
    mark(b, range(0, j, 'done'));
    mark(c, range(0, i + j, 'done'));
    if (i + j >= 1) {
      mark(c, [[i + j - 1, 'compare']]);
      lift(c, i + j - 1);
      pointer(c, 'i + j - 1', i + j - 1, 'blue');
    }
    if (i > 0) pointer(a, 'i - 1', i - 1, 'blue');
    if (j > 0) pointer(b, 'j - 1', j - 1, 'orange');
  }
  return [a, b, c];
}

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function isInterleave(s1, s2, s3) {
    const m = s1.length;
    const n = s2.length;
    if (m + n !== s3.length) {
        return false;
    }
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
    dp[0][0] = true;
    for (let i = 0; i <= m; i++) {
        for (let j = 0; j <= n; j++) {
            if (i > 0 && dp[i - 1][j] && s1[i - 1] === s3[i + j - 1]) {
                dp[i][j] = true;
            }
            if (j > 0 && dp[i][j - 1] && s2[j - 1] === s3[i + j - 1]) {
                dp[i][j] = true;
            }
        }
    }
    return dp[m][n];
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][j] is true when s1\'s first i letters and s2\'s first j letters can be interleaved into s3\'s first i + j letters. dp[0][0] = true. ' +
    'The last of those letters, s3[i + j - 1], came from s1 (needs s1[i - 1] to equal it and dp[i - 1][j]) or from s2 ' +
    '(needs s2[j - 1] to equal it and dp[i][j - 1]). If the lengths do not add up, the answer is false at once.',
  complexity: { time: 'O(m · n)', space: 'O(m · n)' },
  functionName: 'isInterleave',
  code: TABLE_CODE,
  python: {
    functionName: 'is_interleave',
    code: `def is_interleave(s1: str, s2: str, s3: str) -> bool:
    m = len(s1)
    n = len(s2)
    if m + n != len(s3):
        return False
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for i in range(m + 1):
        for j in range(n + 1):
            if i > 0 and dp[i - 1][j] and s1[i - 1] == s3[i + j - 1]:
                dp[i][j] = True
            if j > 0 and dp[i][j - 1] and s2[j - 1] == s3[i + j - 1]:
                dp[i][j] = True
    return dp[m][n]`,
    lines: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 19],
    watch: ['i', 'j', 's3[i + j - 1] if i + j > 0 else None', 'dp[i][j]'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'j', 's3[i + j - 1]', 'dp[i][j]'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as boolean[][] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const fromS1 = ctx.line === lineOf(TABLE_CODE, 'if (i > 0') && ctx.kind === 'test';
    const fromS2 = ctx.line === lineOf(TABLE_CODE, 'if (j > 0') && ctx.kind === 'test';
    const reads: [number, number][] = fromS1 && i! > 0 ? [[i! - 1, j!]] : fromS2 && j! > 0 ? [[i!, j! - 1]] : [];
    let message: Visual['message'];
    if ((fromS1 && i! > 0) || (fromS2 && j! > 0)) {
      const who = fromS1 ? 's1' : 's2';
      message = ctx.cond ? { text: `s3[${i! + j! - 1}] can come from ${who}: dp[${i}][${j}] is true`, tone: 'success' } : { text: `s3[${i! + j! - 1}] cannot come from ${who} here`, tone: 'info' };
    }
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp (row i: first i of s1; column j: first j of s2)', {
          at: i !== undefined && j !== undefined && i < dp.length && j < dp[0].length ? [i, j] : undefined,
          atName: 'i,j',
          reads,
          show: tf,
          good: (_r, _c, x) => x === true,
        })
      : undefined;
    return visual(ctx, [...strings(ctx), g], message);
  },
};

// ════════════════════════════ Solution 2: One row ════════════════════════════
const ROW_CODE = `function isInterleave(s1, s2, s3) {
    const m = s1.length;
    const n = s2.length;
    if (m + n !== s3.length) {
        return false;
    }
    const dp = new Array(n + 1).fill(false);
    for (let i = 0; i <= m; i++) {
        for (let j = 0; j <= n; j++) {
            if (i === 0 && j === 0) {
                dp[j] = true;
            } else {
                const fromS1 = i > 0 && dp[j] && s1[i - 1] === s3[i + j - 1];
                const fromS2 = j > 0 && dp[j - 1] && s2[j - 1] === s3[i + j - 1];
                dp[j] = fromS1 || fromS2;
            }
        }
    }
    return dp[n];
}`;

const oneRow: SolutionSource = {
  name: 'One row',
  approach:
    'Keep one row dp over j. Before dp[j] is updated it still holds row i - 1 (the cell above). dp[j - 1] was just updated, ' +
    'so it is row i (the cell to the left). The same two rules then give the new dp[j].',
  complexity: { time: 'O(m · n)', space: 'O(n)' },
  functionName: 'isInterleave',
  code: ROW_CODE,
  python: {
    functionName: 'is_interleave',
    code: `def is_interleave(s1: str, s2: str, s3: str) -> bool:
    m = len(s1)
    n = len(s2)
    if m + n != len(s3):
        return False
    dp = [False] * (n + 1)
    for i in range(m + 1):
        for j in range(n + 1):
            if i == 0 and j == 0:
                dp[j] = True
            else:
                from_s1 = i > 0 and dp[j] and s1[i - 1] == s3[i + j - 1]
                from_s2 = j > 0 and dp[j - 1] and s2[j - 1] == s3[i + j - 1]
                dp[j] = from_s1 or from_s2
    return dp[n]`,
    lines: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 19],
    vars: { from_s1: 'fromS1', from_s2: 'fromS2' },
    watch: ['i', 'j', 'from_s1', 'from_s2', 'dp'],
    iterationColumns: ['i', 'dp'],
  },
  watch: ['i', 'j', 'fromS1', 'fromS2', 'dp'],
  iterationColumns: ['i', 'dp'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as boolean[] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const L = (t: string) => ctx.line === lineOf(ROW_CODE, t);
    const reads = L('const fromS1') ? [j] : L('const fromS2') ? [j! - 1] : [];
    let message: Visual['message'];
    if (L('dp[j] = fromS1')) message = v.fromS1 || v.fromS2 ? { text: `s3[${i! + j! - 1}] can come from ${v.fromS1 ? 's1' : 's2'}`, tone: 'success' } : { text: `s3[${i! + j! - 1}] cannot come from s1 or s2 here`, tone: 'info' };
    const row = dp
      ? dpRow('dp-row', dp.map(tf), `dp (left of j: row ${i ?? 0}; j and right: row ${(i ?? 1) - 1})`, {
          at: j !== undefined && j < dp.length ? j : undefined,
          atName: 'j',
          reads,
          good: (k) => dp[k],
        })
      : undefined;
    return visual(ctx, [...strings(ctx), row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const interleavingString = defineProblem({
  id: 'interleaving-string',
  title: 'Interleaving String',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/interleaving-string',
  description:
    'You are given three strings s1, s2 and s3. Return true if s3 can be formed by interleaving s1 and s2: ' +
    'taking all letters of both, keeping each string\'s own order.',
  solutions: [table, oneRow],
});
