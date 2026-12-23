import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, gridView, markCell, visual } from './draw';

/*
 * Set Matrix Zeroes (NeetCode 150 · Math & Geometry)
 * Every 0 makes its whole row and column 0. Find all the original zeros first, then write the new ones,
 * so a new 0 does not spread further.
 *
 * Two solutions:
 * - Row and column flags: two arrays remember which rows and columns hold a 0 (O(m + n) space)
 * - First row and column as flags: store the same flags inside the matrix itself (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[0, 1], [1, 0]]], expected: [[0, 0], [0, 0]] },
  { name: 'Example 2', args: [[[1, 2, 3], [4, 0, 5], [6, 7, 8]]], expected: [[1, 0, 3], [0, 0, 0], [6, 0, 8]] },
  { name: 'A zero in the first row', args: [[[1, 0, 3], [4, 5, 6], [7, 8, 9]]], expected: [[0, 0, 0], [4, 0, 6], [7, 0, 9]] },
];

// ════════════════════════════ Solution 1: Row and column flags ════════════════════════════
const FLAGS_CODE = `function setZeroes(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const zeroRow = new Array(rows).fill(false);
    const zeroCol = new Array(cols).fill(false);
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (matrix[r][c] === 0) {
                zeroRow[r] = true;
                zeroCol[c] = true;
            }
        }
    }
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (zeroRow[r] || zeroCol[c]) {
                matrix[r][c] = 0;
            }
        }
    }
    return matrix;
}`;

const flags: SolutionSource = {
  name: 'Row and column flags',
  approach:
    'First pass: for every 0, flag its row and its column. Second pass: set a cell to 0 if its row or column is flagged. ' +
    'Writing zeros only in the second pass keeps new zeros from spreading.',
  complexity: { time: 'O(m · n)', space: 'O(m + n)' },
  functionName: 'setZeroes',
  code: FLAGS_CODE,
  python: {
    functionName: 'set_zeroes',
    code: `def set_zeroes(matrix: list[list[int]]) -> list[list[int]]:
    rows, cols = len(matrix), len(matrix[0])
    zero_row = [False] * rows
    zero_col = [False] * cols
    for r in range(rows):
        for c in range(cols):
            if matrix[r][c] == 0:
                zero_row[r] = True
                zero_col[c] = True
    for r in range(rows):
        for c in range(cols):
            if zero_row[r] or zero_col[c]:
                matrix[r][c] = 0
    return matrix`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 21],
    vars: { zero_row: 'zeroRow', zero_col: 'zeroCol' },
    watch: ['r', 'c', 'zero_row', 'zero_col'],
    iterationColumns: ['r', 'zero_row', 'zero_col'],
  },
  watch: ['r', 'c', 'zeroRow', 'zeroCol'],
  iterationColumns: ['r', 'zeroRow', 'zeroCol'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const zeroRow = v.zeroRow as boolean[] | undefined;
    const zeroCol = v.zeroCol as boolean[] | undefined;
    const r = v.r as number | undefined;
    const c = v.c as number | undefined;
    const g = gridView('matrix-cells', v.matrix as Value[][], {
      label: 'matrix (yellow: in a flagged row or column)',
      state: (rr, cc) => (zeroRow?.[rr] || zeroCol?.[cc] ? 'compare' : undefined),
      at: { r, c },
      atName: 'r,c',
    });
    let message: Visual['message'];
    if (ctx.line === lineOf(FLAGS_CODE, 'if (matrix[r][c] === 0)') && ctx.kind === 'test' && ctx.cond) {
      markCell(g, r!, c!, 'mismatch');
      message = { text: `A 0 at (${r}, ${c}): flag row ${r} and column ${c}`, tone: 'warning' };
    }
    if (ctx.line === lineOf(FLAGS_CODE, 'matrix[r][c] = 0')) message = { text: `Row ${r} or column ${c} is flagged: set (${r}, ${c}) to 0`, tone: 'info' };
    return visual(ctx, [g, zeroRow ? array('zeroRow', zeroRow) : undefined, zeroCol ? array('zeroCol', zeroCol) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: First row and column as flags ════════════════════════════
const INPLACE_CODE = `function setZeroes(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    let firstRowZero = false;
    for (let c = 0; c < cols; c++) {
        if (matrix[0][c] === 0) {
            firstRowZero = true;
        }
    }
    for (let r = 1; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (matrix[r][c] === 0) {
                matrix[r][0] = 0;
                matrix[0][c] = 0;
            }
        }
    }
    for (let r = 1; r < rows; r++) {
        for (let c = 1; c < cols; c++) {
            if (matrix[r][0] === 0 || matrix[0][c] === 0) {
                matrix[r][c] = 0;
            }
        }
    }
    if (matrix[0][0] === 0) {
        for (let r = 1; r < rows; r++) {
            matrix[r][0] = 0;
        }
    }
    if (firstRowZero) {
        for (let c = 0; c < cols; c++) {
            matrix[0][c] = 0;
        }
    }
    return matrix;
}`;

const inPlace: SolutionSource = {
  name: 'First row and column as flags',
  approach:
    'Use the matrix itself for the flags: a 0 at (r, c) sets matrix[r][0] and matrix[0][c] to 0. Those cells are zeroed in the end anyway. ' +
    'The first row\'s own flag would collide with column 0\'s, so remember it in firstRowZero first. Then fill the inner cells from the flags, ' +
    'then column 0 (flagged by matrix[0][0]), then row 0.',
  complexity: { time: 'O(m · n)', space: 'O(1)' },
  functionName: 'setZeroes',
  code: INPLACE_CODE,
  python: {
    functionName: 'set_zeroes',
    approach:
      'Use the matrix itself for the flags: a 0 at (r, c) sets matrix[r][0] and matrix[0][c] to 0. Those cells are zeroed in the end anyway. ' +
      'The flag of row 0 would collide with the flag of column 0, so remember it in first_row_zero first. `0 in matrix[0]` checks the whole row. ' +
      'Then fill the inner cells from the flags, then column 0 (flagged by matrix[0][0]), then row 0.',
    code: `def set_zeroes(matrix: list[list[int]]) -> list[list[int]]:
    rows, cols = len(matrix), len(matrix[0])
    first_row_zero = 0 in matrix[0]
    for r in range(1, rows):
        for c in range(cols):
            if matrix[r][c] == 0:
                matrix[r][0] = 0
                matrix[0][c] = 0
    for r in range(1, rows):
        for c in range(1, cols):
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
    if matrix[0][0] == 0:
        for r in range(1, rows):
            matrix[r][0] = 0
    if first_row_zero:
        for c in range(cols):
            matrix[0][c] = 0
    return matrix`,
    lines: [1, 2, 4, 10, 11, 12, 13, 14, 18, 19, 20, 21, 25, 26, 27, 30, 31, 32, 35],
    vars: { first_row_zero: 'firstRowZero' },
    watch: ['r', 'c', 'first_row_zero'],
    iterationColumns: ['r', 'first_row_zero'],
  },
  watch: ['r', 'c', 'firstRowZero'],
  iterationColumns: ['r', 'firstRowZero'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const r = v.r as number | undefined;
    const c = v.c as number | undefined;
    const g = gridView('matrix-cells', v.matrix as Value[][], {
      label: `matrix (faded: the flag row and column; firstRowZero = ${v.firstRowZero ?? '?'})`,
      state: (rr, cc) => (rr === 0 || cc === 0 ? 'dim' : undefined),
      at: { r: r ?? (c !== undefined ? 0 : undefined), c },
      atName: 'r,c',
    });
    let message: Visual['message'];
    if (ctx.line === lineOf(INPLACE_CODE, 'if (matrix[r][c] === 0)') && ctx.kind === 'test' && ctx.cond) {
      markCell(g, r!, 0, 'mismatch');
      markCell(g, 0, c!, 'mismatch');
      message = { text: `A 0 at (${r}, ${c}): flag it in (${r}, 0) and (0, ${c})`, tone: 'warning' };
    }
    if (ctx.line === lineOf(INPLACE_CODE, 'if (matrix[r][0] === 0 ||') && ctx.kind === 'test') {
      markCell(g, r!, 0, 'compare');
      markCell(g, 0, c!, 'compare');
      if (ctx.cond) message = { text: `Row ${r} or column ${c} is flagged: set (${r}, ${c}) to 0`, tone: 'info' };
    }
    return visual(ctx, [g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const setMatrixZeroes = defineProblem({
  id: 'set-matrix-zeroes',
  title: 'Set Matrix Zeroes',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/set-zeroes-in-matrix',
  description:
    'You are given an m × n matrix. If a cell is 0, set its entire row and column to 0. Do it in place. The app shows the matrix it returns.',
  solutions: [flags, inPlace],
});
