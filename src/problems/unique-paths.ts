import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, dpTable, lineOf } from './dp';
import { visual } from './draw';

/*
 * Unique Paths (NeetCode 150 · 2-D Dynamic Programming)
 * The robot moves only down or right. The last move into a cell comes from above or from the left,
 * so paths(r, c) = paths(r - 1, c) + paths(r, c - 1).
 *
 * Two solutions:
 * - DP table: fill an m × n table (O(m · n) space)
 * - One row:  each cell only reads the cell above (same column, old value) and the cell to its left (O(n) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [3, 6], expected: 21 },
  { name: 'Example 2', args: [3, 3], expected: 6 },
];

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function uniquePaths(m, n) {
    const dp = Array.from({ length: m }, () => new Array(n).fill(1));
    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        }
    }
    return dp[m - 1][n - 1];
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[r][c] is the number of paths from the top-left to cell (r, c). The top row and left column have exactly one path each ' +
    '(go straight). Any other cell is entered from above or from the left, so dp[r][c] = dp[r - 1][c] + dp[r][c - 1].',
  complexity: { time: 'O(m · n)', space: 'O(m · n)' },
  functionName: 'uniquePaths',
  code: TABLE_CODE,
  python: {
    functionName: 'unique_paths',
    code: `def unique_paths(m: int, n: int) -> int:
    dp = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[m - 1][n - 1]`,
    lines: [1, 2, 3, 4, 5, 8],
    watch: ['r', 'c', 'dp[r - 1][c]', 'dp[r][c - 1]'],
    iterationColumns: ['r', 'dp[r]'],
  },
  watch: ['r', 'c', 'dp[r - 1][c]', 'dp[r][c - 1]'],
  iterationColumns: ['r', 'dp[r]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as number[][] | undefined;
    const m = v.m as number;
    const n = v.n as number;
    const r = v.r as number | undefined;
    const c = v.c as number | undefined;
    const filling = ctx.line === lineOf(TABLE_CODE, 'dp[r][c] =');
    let message: Visual['message'];
    if (filling && dp) message = { text: `From above ${dp[r! - 1][c!]} + from the left ${dp[r!][c! - 1]} = ${dp[r! - 1][c!] + dp[r!][c! - 1]}`, tone: 'info' };
    const inside = r !== undefined && c !== undefined && r < m && c < n;
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp (paths from the top-left to each cell)', {
          at: inside ? [r, c] : undefined,
          atName: 'r,c',
          reads: filling ? [[r! - 1, c!], [r!, c! - 1]] : [],
          dim: (rr, cc) => r !== undefined && rr > 0 && cc > 0 && (rr > r || (rr === r && c !== undefined && cc > c)),
        })
      : undefined;
    return visual(ctx, [g], message);
  },
};

// ════════════════════════════ Solution 2: One row ════════════════════════════
const ROW_CODE = `function uniquePaths(m, n) {
    const row = new Array(n).fill(1);
    for (let r = 1; r < m; r++) {
        for (let c = 1; c < n; c++) {
            row[c] += row[c - 1];
        }
    }
    return row[n - 1];
}`;

const oneRow: SolutionSource = {
  name: 'One row',
  approach:
    'Each row only reads the row above it. Keep one row. Before row[c] is updated, it still holds the value from the row above. ' +
    'row[c - 1] was just updated, so it is the cell to the left in the current row. So row[c] += row[c - 1] is "above + left".',
  complexity: { time: 'O(m · n)', space: 'O(n)' },
  functionName: 'uniquePaths',
  code: ROW_CODE,
  python: {
    functionName: 'unique_paths',
    code: `def unique_paths(m: int, n: int) -> int:
    row = [1] * n
    for r in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[n - 1]`,
    lines: [1, 2, 3, 4, 5, 8],
    watch: ['r', 'c', 'row'],
    iterationColumns: ['r', 'row'],
  },
  watch: ['r', 'c', 'row'],
  iterationColumns: ['r', 'row'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const row = v.row as number[] | undefined;
    const r = v.r as number | undefined;
    const c = v.c as number | undefined;
    const n = v.n as number;
    const filling = ctx.line === lineOf(ROW_CODE, 'row[c] +=');
    let message: Visual['message'];
    if (filling && row) message = { text: `Row ${r}, column ${c}: above ${row[c!]} + left ${row[c! - 1]} = ${row[c!] + row[c! - 1]}`, tone: 'info' };
    const a = row
      ? dpRow('row-cells', row, r === undefined ? 'row (the top row)' : `row (left of c: row ${r}; c and right: still row ${r - 1})`, {
          at: c !== undefined && c < n ? c : undefined,
          atName: 'c',
          reads: filling ? [c! - 1] : [],
        })
      : undefined;
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const uniquePaths = defineProblem({
  id: 'unique-paths',
  title: 'Unique Paths',
  difficulty: 'Medium',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/count-paths',
  description:
    'There is an m × n grid. A robot starts at the top-left cell and can only move down or right. ' +
    'Return the number of different paths to the bottom-right cell.',
  solutions: [table, oneRow],
});
