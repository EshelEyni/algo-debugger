import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { gridView, markCell, pointCell, visual } from './draw';

/*
 * Rotate Image (NeetCode 150 · Math & Geometry)
 * Turn an n × n matrix 90 degrees clockwise. Cell (r, c) moves to (c, n - 1 - r).
 *
 * Two solutions:
 * - Copy:                write each cell to its new place in a new matrix, then copy it back (O(n²) extra space)
 * - Transpose and reverse: flip over the main diagonal, then reverse each row; both are swaps in place (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 2], [3, 4]]], expected: [[3, 1], [4, 2]] },
  { name: 'Example 2', args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
];

// ════════════════════════════ Solution 1: Copy ════════════════════════════
const COPY_CODE = `function rotate(matrix) {
    const n = matrix.length;
    const out = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            out[c][n - 1 - r] = matrix[r][c];
        }
    }
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            matrix[r][c] = out[r][c];
        }
    }
    return matrix;
}`;

const copy: SolutionSource = {
  name: 'Copy',
  approach:
    'Row r of the matrix becomes column n - 1 - r of the result: cell (r, c) goes to (c, n - 1 - r). Write every cell into a new matrix out, ' +
    'then copy out back into matrix.',
  complexity: { time: 'O(n²)', space: 'O(n²)' },
  functionName: 'rotate',
  code: COPY_CODE,
  python: {
    functionName: 'rotate',
    code: `def rotate(matrix: list[list[int]]) -> list[list[int]]:
    n = len(matrix)
    out = [[0] * n for _ in range(n)]
    for r in range(n):
        for c in range(n):
            out[c][n - 1 - r] = matrix[r][c]
    for r in range(n):
        for c in range(n):
            matrix[r][c] = out[r][c]
    return matrix`,
    lines: [1, 2, 3, 4, 5, 6, 9, 10, 11, 14],
    watch: ['r', 'c', 'matrix[r][c]'],
    iterationColumns: ['r', 'out'],
  },
  watch: ['r', 'c', 'matrix[r][c]'],
  iterationColumns: ['r', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number | undefined;
    const r = v.r as number | undefined;
    const c = v.c as number | undefined;
    const moving = ctx.line === lineOf(COPY_CODE, 'out[c][n - 1 - r]');
    const back = ctx.line === lineOf(COPY_CODE, 'matrix[r][c] = out[r][c]');
    const m = gridView('matrix-cells', v.matrix as Value[][], { label: 'matrix', at: { r, c }, atName: 'r,c' });
    const out = v.out as number[][] | undefined;
    let o;
    let message: Visual['message'];
    if (out) {
      o = gridView('out-cells', out, { label: 'out (the rotated copy)' });
      if (moving) {
        markCell(o, c!, n! - 1 - r!, 'active');
        pointCell(o, 'new place', c!, n! - 1 - r!, 'orange');
        message = { text: `(${r}, ${c}) moves to (${c}, ${n! - 1 - r!})`, tone: 'info' };
      }
      if (back) {
        markCell(o, r!, c!, 'active');
        message = { text: 'Copy the result back into matrix', tone: 'info' };
      }
    }
    return visual(ctx, [m, o], message);
  },
};

// ════════════════════════════ Solution 2: Transpose and reverse ════════════════════════════
const SWAP_CODE = `function rotate(matrix) {
    const n = matrix.length;
    for (let r = 0; r < n; r++) {
        for (let c = r + 1; c < n; c++) {
            [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
        }
    }
    for (const row of matrix) {
        row.reverse();
    }
    return matrix;
}`;

const transposeReverse: SolutionSource = {
  name: 'Transpose and reverse',
  approach:
    'Transposing swaps (r, c) with (c, r): rows become columns. Then reversing each row flips left and right. Together, ' +
    'cell (r, c) ends at (c, n - 1 - r): a clockwise turn. Both steps are swaps, so no extra matrix is needed.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'rotate',
  code: SWAP_CODE,
  python: {
    functionName: 'rotate',
    approach:
      'Transposing swaps (r, c) with (c, r): rows become columns. Then reversing each row flips left and right. Together, ' +
      'cell (r, c) ends at (c, n - 1 - r): a clockwise turn. Both steps are swaps, so no extra matrix is needed. ' +
      'Python swaps two cells in one line. The short form zip(*matrix[::-1]) also rotates, but it builds new rows, so it is not in place.',
    code: `def rotate(matrix: list[list[int]]) -> list[list[int]]:
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()
    return matrix`,
    lines: [1, 2, 3, 4, 5, 8, 9, 11],
    watch: ['r', 'c', 'matrix'],
    iterationColumns: ['r', 'matrix'],
  },
  watch: ['r', 'c', 'matrix'],
  iterationColumns: ['r', 'matrix'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const r = v.r as number | undefined;
    const c = v.c as number | undefined;
    const matrix = v.matrix as Value[][];
    const n = matrix.length;
    const swapping = ctx.line === lineOf(SWAP_CODE, '[matrix[r][c], matrix[c][r]]');
    const k = ctx.loop?.line === lineOf(SWAP_CODE, 'for (const row') ? ctx.loop.index : undefined;
    const g = gridView('matrix-cells', matrix, {
      label: k === undefined ? 'matrix (faded: the diagonal stays)' : 'matrix (transposed; now reverse each row)',
      state: (rr, cc) => (k !== undefined ? (rr === k ? 'active' : undefined) : rr === cc ? 'dim' : undefined),
    });
    let message: Visual['message'];
    if (swapping) {
      markCell(g, r!, c!, 'compare');
      markCell(g, c!, r!, 'compare');
      pointCell(g, 'r,c', r!, c!, 'blue');
      pointCell(g, 'c,r', c!, r!, 'orange');
      message = { text: `Swap (${r}, ${c}) and (${c}, ${r})`, tone: 'info' };
    }
    if (ctx.line === lineOf(SWAP_CODE, 'row.reverse()')) message = { text: `Reverse row ${k}`, tone: 'info' };
    if (r !== undefined && c !== undefined && r < n && c < n && !swapping && k === undefined) pointCell(g, 'r,c', r, c, 'blue');
    return visual(ctx, [g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const rotateImage = defineProblem({
  id: 'rotate-image',
  title: 'Rotate Image',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/rotate-matrix',
  description:
    'You are given an n × n matrix. Rotate it 90 degrees clockwise, in place: change the given matrix, without making another one ' +
    '(the first solution does, to show the idea). The app shows the matrix it returns.',
  solutions: [copy, transposeReverse],
});
