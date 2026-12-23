import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpTable, lineOf } from './dp';
import { gridView, markCell, pointCell, visual } from './draw';

/*
 * Longest Increasing Path in a Matrix (NeetCode 150 · 2-D Dynamic Programming)
 * Moves go up, down, left or right, always to a bigger value. A path can never come back, so there are no cycles,
 * and the longest path from a cell is 1 + the longest from its best bigger neighbor.
 *
 * Two solutions:
 * - DFS with memo: memo[r][c] = the longest path starting at (r, c), found in post-order with a stack (O(rows · cols))
 * - Topological layers: peel off the cells with no smaller neighbor, layer by layer; the number of layers is the answer
 *
 * The app steps one function and not recursive calls, so the depth-first search uses a stack.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[5, 5, 3], [2, 3, 6], [1, 1, 1]]], expected: 4 },
  { name: 'Example 2', args: [[[1, 2, 3], [2, 1, 4], [7, 6, 5]]], expected: 7 },
];

// ════════════════════════════ Solution 1: DFS with memo ════════════════════════════
const DFS_CODE = `function longestIncreasingPath(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const memo = Array.from({ length: rows }, () => new Array(cols).fill(0));
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let best = 0;
    for (let r0 = 0; r0 < rows; r0++) {
        for (let c0 = 0; c0 < cols; c0++) {
            const stack = [[r0, c0, false]];
            while (stack.length > 0) {
                const [r, c, ready] = stack.pop();
                if (memo[r][c] > 0) {
                    continue;
                }
                if (!ready) {
                    stack.push([r, c, true]);
                    for (const [dr, dc] of dirs) {
                        const nr = r + dr;
                        const nc = c + dc;
                        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && matrix[nr][nc] > matrix[r][c] && memo[nr][nc] === 0) {
                            stack.push([nr, nc, false]);
                        }
                    }
                } else {
                    let len = 1;
                    for (const [dr, dc] of dirs) {
                        const nr = r + dr;
                        const nc = c + dc;
                        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && matrix[nr][nc] > matrix[r][c]) {
                            len = Math.max(len, 1 + memo[nr][nc]);
                        }
                    }
                    memo[r][c] = len;
                    best = Math.max(best, len);
                }
            }
        }
    }
    return best;
}`;

const dfs: SolutionSource = {
  name: 'DFS with memo',
  approach:
    'memo[r][c] is the longest increasing path that starts at (r, c), or 0 if not known yet. To find it, first find it for every bigger neighbor. ' +
    'The stack holds [r, c, ready]. A cell seen the first time is pushed back as ready, with its unknown bigger neighbors on top. ' +
    'When it comes back ready, all those neighbors are done: memo = 1 + the best of them. Each cell is solved once.',
  complexity: { time: 'O(rows · cols)', space: 'O(rows · cols)' },
  functionName: 'longestIncreasingPath',
  code: DFS_CODE,
  python: {
    functionName: 'longest_increasing_path',
    code: `def longest_increasing_path(matrix: list[list[int]]) -> int:
    rows = len(matrix)
    cols = len(matrix[0])
    memo = [[0] * cols for _ in range(rows)]
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    best = 0
    for r0 in range(rows):
        for c0 in range(cols):
            stack = [(r0, c0, False)]
            while stack:
                r, c, ready = stack.pop()
                if memo[r][c] > 0:
                    continue
                if not ready:
                    stack.append((r, c, True))
                    for dr, dc in dirs:
                        nr, nc = r + dr, c + dc
                        if (0 <= nr < rows and 0 <= nc < cols
                                and matrix[nr][nc] > matrix[r][c]
                                and memo[nr][nc] == 0):
                            stack.append((nr, nc, False))
                else:
                    length = 1
                    for dr, dc in dirs:
                        nr, nc = r + dr, c + dc
                        if (0 <= nr < rows and 0 <= nc < cols
                                and matrix[nr][nc] > matrix[r][c]):
                            length = max(length, 1 + memo[nr][nc])
                    memo[r][c] = length
                    best = max(best, length)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 20, 0, 0, 21, 24, 25, 26, 27, 29, 0, 30, 33, 34, 39],
    vars: { length: 'len' },
    watch: ['r', 'c', 'ready', 'length', 'best'],
    iterationColumns: ['r0', 'c0', 'best'],
  },
  watch: ['r', 'c', 'ready', 'len', 'best'],
  iterationColumns: ['r0', 'c0', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const matrix = v.matrix as number[][];
    const memo = v.memo as number[][] | undefined;
    const stack = (v.stack as [number, number, boolean][] | undefined) ?? [];
    const waiting = new Set(stack.map(([r, c]) => `${r},${c}`));
    const g = gridView('matrix-cells', matrix, {
      label: 'matrix (yellow: on the stack; green: solved)',
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
      state: (r, c) => (waiting.has(`${r},${c}`) ? 'compare' : memo && memo[r][c] > 0 ? 'match' : undefined),
    });
    pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
    let message: Visual['message'];
    const L = (t: string) => ctx.line === lineOf(DFS_CODE, t);
    if (L('stack.push([r, c, true])')) message = { text: `First visit to ${matrix[v.r as number][v.c as number]}: solve its bigger neighbors first`, tone: 'info' };
    if (L('memo[r][c] = len')) {
      message = { text: `All bigger neighbors are solved: the longest path from ${matrix[v.r as number][v.c as number]} is ${v.len}`, tone: 'success' };
      markCell(g, v.r as number, v.c as number, 'match');
    }
    if (L('len = Math.max')) message = { text: `Through ${matrix[v.nr as number][v.nc as number]}: 1 + ${memo![v.nr as number][v.nc as number]}`, tone: 'info' };
    const m = memo ? dpTable('memo-table', memo as Value[][], 'memo (longest path starting at each cell; blank: unknown)', { show: (x) => (x === 0 ? '' : x), good: (_r, _c, x) => (x as number) > 0 }) : undefined;
    return visual(ctx, [g, m], message);
  },
};

// ════════════════════════════ Solution 2: Topological layers ════════════════════════════
const LAYERS_CODE = `function longestIncreasingPath(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const smaller = Array.from({ length: rows }, () => new Array(cols).fill(0));
    let queue = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            for (const [dr, dc] of dirs) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && matrix[nr][nc] < matrix[r][c]) {
                    smaller[r][c]++;
                }
            }
            if (smaller[r][c] === 0) {
                queue.push([r, c]);
            }
        }
    }
    let layers = 0;
    while (queue.length > 0) {
        layers++;
        const next = [];
        for (const [r, c] of queue) {
            for (const [dr, dc] of dirs) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && matrix[nr][nc] > matrix[r][c]) {
                    smaller[nr][nc]--;
                    if (smaller[nr][nc] === 0) {
                        next.push([nr, nc]);
                    }
                }
            }
        }
        queue = next;
    }
    return layers;
}`;

const layers: SolutionSource = {
  name: 'Topological layers',
  approach:
    'Think of an arrow from each cell to every bigger neighbor. smaller[r][c] counts the arrows into a cell. Cells with none can start a path: ' +
    'they are layer 1. Removing a layer removes its arrows; cells whose count reaches 0 form the next layer. ' +
    'A path takes one cell from each layer, so the number of layers is the longest path.',
  complexity: { time: 'O(rows · cols)', space: 'O(rows · cols)' },
  functionName: 'longestIncreasingPath',
  code: LAYERS_CODE,
  python: {
    functionName: 'longest_increasing_path',
    code: `def longest_increasing_path(matrix: list[list[int]]) -> int:
    rows = len(matrix)
    cols = len(matrix[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    smaller = [[0] * cols for _ in range(rows)]
    queue = []
    for r in range(rows):
        for c in range(cols):
            for dr, dc in dirs:
                nr, nc = r + dr, c + dc
                if (0 <= nr < rows and 0 <= nc < cols
                        and matrix[nr][nc] < matrix[r][c]):
                    smaller[r][c] += 1
            if smaller[r][c] == 0:
                queue.append((r, c))
    layers = 0
    while queue:
        layers += 1
        next_queue = []
        for r, c in queue:
            for dr, dc in dirs:
                nr, nc = r + dr, c + dc
                if (0 <= nr < rows and 0 <= nc < cols
                        and matrix[nr][nc] > matrix[r][c]):
                    smaller[nr][nc] -= 1
                    if smaller[nr][nc] == 0:
                        next_queue.append((nr, nc))
        queue = next_queue
    return layers`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 0, 13, 16, 17, 21, 22, 23, 24, 25, 26, 27, 29, 0, 30, 31, 32, 37, 39],
    vars: { next_queue: 'next' },
    watch: ['r', 'c', 'layers', 'queue'],
    iterationColumns: ['layers', 'queue'],
  },
  watch: ['r', 'c', 'layers', 'queue'],
  iterationColumns: ['layers', 'queue'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const matrix = v.matrix as number[][];
    const smaller = v.smaller as number[][] | undefined;
    const queue = (v.queue as number[][] | undefined) ?? [];
    const next = (v.next as number[][] | undefined) ?? [];
    const inQ = new Set(queue.map(([r, c]) => `${r},${c}`));
    const inNext = new Set(next.map(([r, c]) => `${r},${c}`));
    const counting = v.layers === undefined;
    const g = gridView('matrix-cells', matrix, {
      label: counting ? 'matrix' : `matrix (yellow: layer ${v.layers}; green: the next layer; faded: earlier layers)`,
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
      state: (r, c) => (inNext.has(`${r},${c}`) ? 'match' : inQ.has(`${r},${c}`) ? 'compare' : !counting && smaller && smaller[r][c] === 0 ? 'done' : undefined),
    });
    pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === lineOf(LAYERS_CODE, 'layers++')) message = { text: `Layer ${(v.layers as number) + 1}: ${queue.length} cell(s) with no smaller neighbor left`, tone: 'info' };
    if (ctx.line === lineOf(LAYERS_CODE, 'next.push')) message = { text: `${matrix[v.nr as number][v.nc as number]} has no smaller neighbor left: it joins the next layer`, tone: 'success' };
    const s = smaller ? dpTable('smaller-table', smaller as Value[][], 'smaller (arrows still coming into each cell)', { dim: (r, c) => !counting && smaller[r][c] === 0 && !inQ.has(`${r},${c}`) && !inNext.has(`${r},${c}`) }) : undefined;
    return visual(ctx, [g, s], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const longestIncreasingPathInAMatrix = defineProblem({
  id: 'longest-increasing-path-in-a-matrix',
  title: 'Longest Increasing Path in a Matrix',
  difficulty: 'Hard',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/longest-increasing-path-in-matrix',
  description:
    'You are given an m × n integer matrix. Return the length of the longest strictly increasing path. ' +
    'From a cell you can move up, down, left or right, but not diagonally and not outside the matrix.',
  solutions: [dfs, layers],
});
