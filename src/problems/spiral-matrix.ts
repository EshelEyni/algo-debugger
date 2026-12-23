import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, gridView, visual } from './draw';

/*
 * Spiral Matrix (NeetCode 150 · Math & Geometry)
 * Read the matrix in a clockwise spiral, from the top-left corner inward.
 *
 * Two solutions:
 * - Walk and turn: walk in one direction; turn right at the edge or at a visited cell (O(m · n) extra for visited)
 * - Shrink the bounds: read the top row, right column, bottom row and left column, then move each bound inward (O(1) extra)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 2], [3, 4]]], expected: [1, 2, 4, 3] },
  { name: 'Example 2', args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
];

// ════════════════════════════ Solution 1: Walk and turn ════════════════════════════
const WALK_CODE = `function spiralOrder(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const seen = Array.from({ length: rows }, () => new Array(cols).fill(false));
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const res = [];
    let r = 0;
    let c = 0;
    let d = 0;
    for (let k = 0; k < rows * cols; k++) {
        res.push(matrix[r][c]);
        seen[r][c] = true;
        const nr = r + dirs[d][0];
        const nc = c + dirs[d][1];
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || seen[nr][nc]) {
            d = (d + 1) % 4;
        }
        r += dirs[d][0];
        c += dirs[d][1];
    }
    return res;
}`;

const walk: SolutionSource = {
  name: 'Walk and turn',
  approach:
    'Walk right first. Read each cell and mark it seen. If the next cell in this direction is outside the matrix or already seen, ' +
    'turn right (right → down → left → up). Stop after reading every cell.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for seen' },
  functionName: 'spiralOrder',
  code: WALK_CODE,
  python: {
    functionName: 'spiral_order',
    code: `def spiral_order(matrix: list[list[int]]) -> list[int]:
    rows, cols = len(matrix), len(matrix[0])
    seen = [[False] * cols for _ in range(rows)]
    dirs = [(0, 1), (1, 0), (0, -1), (-1, 0)]
    res = []
    r = c = d = 0
    for _ in range(rows * cols):
        res.append(matrix[r][c])
        seen[r][c] = True
        nr = r + dirs[d][0]
        nc = c + dirs[d][1]
        if not (0 <= nr < rows and 0 <= nc < cols) or seen[nr][nc]:
            d = (d + 1) % 4
        r += dirs[d][0]
        c += dirs[d][1]
    return res`,
    lines: [1, 2, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 16, 18, 19, 21],
    watch: ['r', 'c', 'd', 'res'],
    iterationColumns: ['len(res)', 'r', 'c', 'd'],
  },
  watch: ['r', 'c', 'd', 'res'],
  iterationColumns: ['k', 'r', 'c', 'd'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const seen = v.seen as boolean[][] | undefined;
    const r = v.r as number | undefined;
    const c = v.c as number | undefined;
    const g = gridView('matrix-cells', v.matrix as Value[][], {
      label: 'matrix (faded: already read)',
      state: (rr, cc) => (seen?.[rr][cc] ? 'done' : undefined),
      at: { r, c },
      atName: 'r,c',
    });
    let message: Visual['message'];
    if (ctx.line === lineOf(WALK_CODE, 'if (nr < 0') && ctx.kind === 'test' && ctx.cond) message = { text: `The next cell is ${(v.nr as number) < 0 || (v.nc as number) < 0 || (v.nr as number) >= (v.rows as number) || (v.nc as number) >= (v.cols as number) ? 'outside' : 'already read'}: turn right`, tone: 'warning' };
    const names = ['right', 'down', 'left', 'up'];
    const res = v.res as Value[] | undefined;
    return visual(ctx, [g, res ? array('res', res, v.d !== undefined ? `res (heading ${names[v.d as number]})` : 'res') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Shrink the bounds ════════════════════════════
const BOUNDS_CODE = `function spiralOrder(matrix) {
    const res = [];
    let top = 0;
    let bottom = matrix.length - 1;
    let left = 0;
    let right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (let c = left; c <= right; c++) {
            res.push(matrix[top][c]);
        }
        top++;
        for (let r = top; r <= bottom; r++) {
            res.push(matrix[r][right]);
        }
        right--;
        if (top <= bottom) {
            for (let c = right; c >= left; c--) {
                res.push(matrix[bottom][c]);
            }
            bottom--;
        }
        if (left <= right) {
            for (let r = bottom; r >= top; r--) {
                res.push(matrix[r][left]);
            }
            left++;
        }
    }
    return res;
}`;

const bounds: SolutionSource = {
  name: 'Shrink the bounds',
  approach:
    'top, bottom, left and right bound the part not read yet. Each lap reads the top row (then top moves down), the right column ' +
    '(right moves left), the bottom row backward (bottom moves up) and the left column upward (left moves right). ' +
    'The two checks stop a single row or column from being read twice.',
  complexity: { time: 'O(m · n)', space: 'O(1) besides the output' },
  functionName: 'spiralOrder',
  code: BOUNDS_CODE,
  python: {
    functionName: 'spiral_order',
    code: `def spiral_order(matrix: list[list[int]]) -> list[int]:
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in reversed(range(left, right + 1)):
                res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in reversed(range(top, bottom + 1)):
                res.append(matrix[r][left])
            left += 1
    return res`,
    lines: [1, 2, 3, 5, 7, 8, 9, 11, 12, 13, 15, 16, 17, 18, 20, 22, 23, 24, 26, 29],
    watch: ['top', 'bottom', 'left', 'right'],
    iterationColumns: ['top', 'bottom', 'left', 'right'],
  },
  watch: ['top', 'bottom', 'left', 'right'],
  iterationColumns: ['top', 'bottom', 'left', 'right'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const top = v.top as number | undefined;
    const bottom = v.bottom as number | undefined;
    const left = v.left as number | undefined;
    const right = v.right as number | undefined;
    const inside = (rr: number, cc: number) => top !== undefined && rr >= top && rr <= bottom! && cc >= left! && cc <= right!;
    const L = (t: string, n = 1) => ctx.line === lineOf(BOUNDS_CODE, t, n);
    let at: { r: number | undefined; c: number | undefined } = { r: undefined, c: undefined };
    if (L('res.push(matrix[top][c])')) at = { r: top, c: v.c as number };
    if (L('res.push(matrix[r][right])')) at = { r: v.r as number, c: right };
    if (L('res.push(matrix[bottom][c])')) at = { r: bottom, c: v.c as number };
    if (L('res.push(matrix[r][left])')) at = { r: v.r as number, c: left };
    const g = gridView('matrix-cells', v.matrix as Value[][], {
      label: 'matrix (yellow: inside the bounds; faded: read)',
      state: (rr, cc) => (right === undefined ? undefined : inside(rr, cc) ? 'compare' : 'done'),
      at,
      atName: 'read',
    });
    let message: Visual['message'];
    if (L('top++')) message = { text: `Top row ${top} is read: top moves down`, tone: 'info' };
    if (L('right--')) message = { text: `Right column ${right} is read: right moves left`, tone: 'info' };
    if (L('bottom--')) message = { text: `Bottom row ${bottom} is read: bottom moves up`, tone: 'info' };
    if (L('left++')) message = { text: `Left column ${left} is read: left moves right`, tone: 'info' };
    const res = v.res as Value[] | undefined;
    return visual(ctx, [g, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const spiralMatrix = defineProblem({
  id: 'spiral-matrix',
  title: 'Spiral Matrix',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/spiral-matrix',
  description: 'You are given an m × n matrix. Return all its elements in clockwise spiral order, starting at the top-left corner.',
  solutions: [walk, bounds],
});
