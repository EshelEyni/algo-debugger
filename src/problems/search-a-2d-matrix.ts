import type { CellState, GridVisual, SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { gridView, markCell, pointCell, visual } from './draw';

/*
 * Search a 2D Matrix (NeetCode 150 · Binary Search)
 * Every row is sorted, and each row starts after the previous row ends. So read row by row,
 * the whole matrix is one sorted list. Two solutions:
 * - Staircase:          start at the top-right corner; each step drops a row or a column (O(m + n))
 * - One binary search:  binary-search the flat index k, which is matrix[⌊k / cols⌋][k % cols] (O(log(m · n)))
 *
 * It is drawn as one big matrix. Ruled-out cells are faded.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const MATRIX = [
  [1, 2, 4, 8],
  [10, 11, 12, 13],
  [14, 20, 30, 40],
];

const CASES = [
  { name: 'Example 1', args: [MATRIX, 10], expected: true },
  { name: 'Example 2', args: [MATRIX, 15], expected: false },
];

/** The matrix, with the cells that `out` picks faded. */
const drawMatrix = (ctx: StepContext, out: (r: number, c: number) => boolean): GridVisual => ({
  ...gridView('matrix', ctx.vars.matrix as number[][], { state: (r, c): CellState | undefined => (out(r, c) ? 'dim' : undefined) }),
  matrix: true,
});

// ════════════════════════════ Solution 1: Staircase ════════════════════════════
const staircase: SolutionSource = {
  name: 'Staircase',
  approach:
    'Start at the top-right corner. Nothing left of it is bigger, and everything below it is bigger. ' +
    'If the value is bigger than the target, the whole column below is too big: move left. ' +
    'If it is smaller, the whole row to the left is too small: move down. Each step drops a row or a column.',
  complexity: { time: 'O(m + n)', space: 'O(1)' },
  functionName: 'searchMatrix',
  code: `function searchMatrix(matrix, target) {
    let row = 0;
    let col = matrix[0].length - 1;
    while (row < matrix.length && col >= 0) {
        const value = matrix[row][col];
        if (value === target) {
            return true;
        }
        if (value > target) {
            col--;
        } else {
            row++;
        }
    }
    return false;
}`,
  python: {
    functionName: 'search_matrix',
    code: `def search_matrix(matrix: list[list[int]], target: int) -> bool:
    row = 0
    col = len(matrix[0]) - 1
    while row < len(matrix) and col >= 0:
        value = matrix[row][col]
        if value == target:
            return True
        if value > target:
            col -= 1
        else:
            row += 1
    return False`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 15],
    watch: ['value', 'target', 'row', 'col'],
    iterationColumns: ['row', 'col', 'value'],
  },
  watch: ['value', 'target', 'row', 'col'],
  iterationColumns: ['row', 'col', 'value'],
  cases: CASES,
  visualize(ctx) {
    const row = ctx.vars.row as number | undefined;
    const col = ctx.vars.col as number | undefined;
    const t = ctx.vars.target as number;
    // Rows above are ruled out; so are columns to the right.
    const g = drawMatrix(ctx, (r, c) => (row !== undefined && r < row) || (col !== undefined && c > col));
    if (row !== undefined) g.rowPointer = { name: 'row', index: row, color: 'orange' };
    if (col !== undefined) g.colPointer = { name: 'col', index: col, color: 'blue' };
    let message: Visual['message'];
    if (row !== undefined && col !== undefined) {
      markCell(g, row, col, (ctx.vars.matrix as number[][])[row]?.[col] === t ? 'match' : 'compare');
      if (ctx.line === 9 && ctx.kind === 'test') {
        const v = (ctx.vars.matrix as number[][])[row][col];
        message = { text: ctx.cond ? `${v} > ${t}: move left` : `${v} < ${t}: move down`, tone: 'info' };
      }
    }
    return visual(ctx, [g], message);
  },
};

// ════════════════════════════ Solution 2: One binary search ════════════════════════════
const flat: SolutionSource = {
  name: 'One binary search',
  approach:
    'Treat the matrix as one sorted list of rows · cols numbers. Flat index k is in row ⌊k / cols⌋ and column k % cols. ' +
    'Binary-search k from 0 to rows · cols - 1 like a normal array. The small number in each cell is its flat index.',
  complexity: { time: 'O(log(m · n))', space: 'O(1)' },
  functionName: 'searchMatrix',
  code: `function searchMatrix(matrix, target) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    let l = 0;
    let r = rows * cols - 1;
    while (l <= r) {
        const m = Math.floor((l + r) / 2);
        const value = matrix[Math.floor(m / cols)][m % cols];
        if (value === target) {
            return true;
        }
        if (value < target) {
            l = m + 1;
        } else {
            r = m - 1;
        }
    }
    return false;
}`,
  python: {
    functionName: 'search_matrix',
    code: `def search_matrix(matrix: list[list[int]], target: int) -> bool:
    rows = len(matrix)
    cols = len(matrix[0])
    l = 0
    r = rows * cols - 1
    while l <= r:
        m = (l + r) // 2
        value = matrix[m // cols][m % cols]
        if value == target:
            return True
        if value < target:
            l = m + 1
        else:
            r = m - 1
    return False`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 18],
    watch: ['m', 'm // cols', 'm % cols', 'value'],
    iterationColumns: ['l', 'r', 'm', 'value'],
  },
  watch: ['m', 'Math.floor(m / cols)', 'm % cols', 'value'],
  iterationColumns: ['l', 'r', 'm', 'value'],
  cases: CASES,
  visualize(ctx) {
    const matrix = ctx.vars.matrix as number[][];
    const cols = matrix[0].length;
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const m = ctx.line >= 7 && ctx.line <= 15 ? (ctx.vars.m as number | undefined) : undefined;
    const t = ctx.vars.target as number;
    // Cells outside l..r are ruled out.
    const g = drawMatrix(ctx, (row, c) => (l !== undefined && row * cols + c < l) || (r !== undefined && row * cols + c > r));
    g.notes = matrix.map((nums, row) => nums.map((_, c) => String(row * cols + c)));
    // Point at flat index k in its cell.
    const at = (name: string, k: number | undefined, color: 'blue' | 'orange' | 'purple') => {
      if (k !== undefined && k >= 0) pointCell(g, name, Math.floor(k / cols), k % cols, color);
    };
    at('l', l, 'blue');
    at('m', m, 'purple');
    at('r', r, 'orange');
    let message: Visual['message'];
    if (l !== undefined && r !== undefined) {
      if (m !== undefined) {
        const v = matrix[Math.floor(m / cols)][m % cols];
        markCell(g, Math.floor(m / cols), m % cols, v === t ? 'match' : 'compare');
        if (ctx.line === 8) message = { text: `m = ${m} → row ${Math.floor(m / cols)}, col ${m % cols}`, tone: 'info' };
        if (ctx.line === 12 && ctx.kind === 'test') message = { text: ctx.cond ? `${v} < ${t}: go right` : `${v} > ${t}: go left`, tone: 'info' };
      }
    }
    return visual(ctx, [g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const searchA2DMatrix = defineProblem({
  id: 'search-a-2d-matrix',
  title: 'Search a 2D Matrix',
  difficulty: 'Medium',
  category: 'Binary Search',
  url: 'https://neetcode.io/problems/search-2d-matrix',
  description:
    'You are given an m x n 2-D integer array matrix and an integer target. Each row in matrix is sorted in non-decreasing order, ' +
    'and the first integer of every row is greater than the last integer of the previous row. ' +
    'Return true if target exists within matrix, or false otherwise. Can you write a solution that runs in O(log(m * n)) time?',
  solutions: [staircase, flat],
});
