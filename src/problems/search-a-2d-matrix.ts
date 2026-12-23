import type { ArrayVisual, SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Search a 2D Matrix (NeetCode 150 · Binary Search)
 * Every row is sorted, and each row starts after the previous row ends. So read row by row,
 * the whole matrix is one sorted list. Two solutions:
 * - Staircase:          start at the top-right corner; each step drops a row or a column (O(m + n))
 * - One binary search:  binary-search the flat index k, which is matrix[⌊k / cols⌋][k % cols] (O(log(m · n)))
 *
 * The matrix is drawn as one array per row.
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

const rows = (ctx: StepContext, labels?: (r: number, c: number) => string): ArrayVisual[] =>
  (ctx.vars.matrix as number[][]).map((row, r) => {
    const a = array(`row-${r}`, row, `matrix[${r}]`);
    if (labels) a.indexLabels = row.map((_, c) => labels(r, c));
    return a;
  });

// ════════════════════════════ Solution 1: Staircase ════════════════════════════
const staircase: SolutionSource = {
  name: 'Staircase',
  approach:
    'Start at the top-right corner. Everything left of it is smaller, and everything below it is bigger. ' +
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
    const arrays = rows(ctx);
    let message: Visual['message'];
    if (row !== undefined && col !== undefined) {
      arrays.forEach((a, r) => {
        // Rows above are ruled out; so are columns to the right.
        if (r < row) mark(a, range(0, a.values.length, 'dim'));
        else mark(a, range(col + 1, a.values.length, 'dim'));
        if (r === row && col >= 0) {
          pointer(a, 'col', col, 'blue');
          const v = a.values[col] as number;
          mark(a, [[col, v === t ? 'match' : 'compare']]);
          lift(a, col);
        }
      });
      if (ctx.line === 9 && ctx.kind === 'test') {
        const v = (ctx.vars.matrix as number[][])[row][col];
        message = { text: ctx.cond ? `${v} > ${t}: move left` : `${v} < ${t}: move down`, tone: 'info' };
      }
    }
    return visual(ctx, arrays, message);
  },
};

// ════════════════════════════ Solution 2: One binary search ════════════════════════════
const flat: SolutionSource = {
  name: 'One binary search',
  approach:
    'Treat the matrix as one sorted list of rows · cols numbers. Flat index k is in row ⌊k / cols⌋ and column k % cols. ' +
    'Binary-search k from 0 to rows · cols - 1 like a normal array. The number under each cell is its flat index.',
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
    const arrays = rows(ctx, (r, c) => String(r * cols + c));
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const m = ctx.line >= 8 && ctx.line <= 15 ? (ctx.vars.m as number | undefined) : undefined;
    const t = ctx.vars.target as number;
    let message: Visual['message'];
    if (l !== undefined && r !== undefined) {
      // Point at flat index k in its row.
      const at = (name: string, k: number, color: 'blue' | 'orange' | 'purple') => {
        const row = Math.floor(k / cols);
        if (row >= 0 && row < arrays.length) pointer(arrays[row], name, k % cols, color);
      };
      at('l', l, 'blue');
      at('r', r, 'orange');
      arrays.forEach((a, row) => mark(a, a.values.flatMap((_, c): [number, 'dim'][] => (row * cols + c < l || row * cols + c > r ? [[c, 'dim']] : []))));
      if (m !== undefined) {
        at('m', m, 'purple');
        const a = arrays[Math.floor(m / cols)];
        const v = a.values[m % cols] as number;
        mark(a, [[m % cols, v === t ? 'match' : 'compare']]);
        lift(a, m % cols);
        if (ctx.line === 8) message = { text: `m = ${m} → row ${Math.floor(m / cols)}, col ${m % cols}`, tone: 'info' };
        if (ctx.line === 12 && ctx.kind === 'test') message = { text: ctx.cond ? `${v} < ${t}: go right` : `${v} > ${t}: go left`, tone: 'info' };
      }
    }
    return visual(ctx, arrays, message);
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
