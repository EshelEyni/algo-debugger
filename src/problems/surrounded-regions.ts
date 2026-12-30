import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { gridView, markCell, pointCell, visual } from './draw';
import { cellKey, cellList, keySet } from './grids';

/*
 * Surrounded Regions (NeetCode 150 · Graphs)
 * Capture every region of "O" cells that does not touch the edge, by turning it into "X".
 * The board is changed in place, so `output: 'board'` checks it after the call.
 *
 * Two solutions:
 * - Check each region:     find each region with a stack; if it never touched the edge, capture it
 * - Mark from the border:  mark every "O" reachable from the edge as "T"; then flip the rest to "X" and "T" back to "O"
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [[['X', 'X', 'X', 'X'], ['X', 'O', 'O', 'X'], ['X', 'X', 'O', 'X'], ['X', 'O', 'X', 'X']]],
    expected: [['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'O', 'X', 'X']],
  },
  { name: 'Example 2', args: [[['X']]], expected: [['X']] },
  {
    name: 'Region reaching the edge',
    args: [[['X', 'O', 'X', 'X'], ['X', 'O', 'O', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'O', 'X'], ['X', 'X', 'X', 'X']]],
    expected: [['X', 'O', 'X', 'X'], ['X', 'O', 'O', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X']],
  },
];

// ════════════════════════════ Solution 1: Check each region ════════════════════════════
const eachRegion: SolutionSource = {
  name: 'Check each region',
  approach:
    'Scan the board. Each "O" not seen yet starts a region: collect all of it with a stack, and note whether any cell is on the edge. ' +
    'A region that never touched the edge is surrounded, so turn all its cells into "X".',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for seen and the region' },
  functionName: 'solve',
  output: 'board',
  code: `function solve(board) {
    const rows = board.length;
    const cols = board[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const seen = board.map((row) => row.map(() => false));
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (board[r][c] !== 'O' || seen[r][c]) {
                continue;
            }
            const region = [];
            let touchesEdge = false;
            const stack = [[r, c]];
            seen[r][c] = true;
            while (stack.length > 0) {
                const [cr, cc] = stack.pop();
                region.push([cr, cc]);
                if (cr === 0 || cc === 0 || cr === rows - 1 || cc === cols - 1) {
                    touchesEdge = true;
                }
                for (const [dr, dc] of dirs) {
                    const nr = cr + dr;
                    const nc = cc + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && board[nr][nc] === 'O' && !seen[nr][nc]) {
                        seen[nr][nc] = true;
                        stack.push([nr, nc]);
                    }
                }
            }
            if (!touchesEdge) {
                for (const [rr, rc] of region) {
                    board[rr][rc] = 'X';
                }
            }
        }
    }
}`,
  python: {
    functionName: 'solve',
    code: `def solve(board: list[list[str]]) -> None:
    rows, cols = len(board), len(board[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    seen = [[False] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if board[r][c] != "O" or seen[r][c]:
                continue
            region = []
            touches_edge = False
            stack = [(r, c)]
            seen[r][c] = True
            while stack:
                cr, cc = stack.pop()
                region.append((cr, cc))
                if cr in (0, rows - 1) or cc in (0, cols - 1):
                    touches_edge = True
                for dr, dc in dirs:
                    nr, nc = cr + dr, cc + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and board[nr][nc] == "O" and not seen[nr][nc]):
                        seen[nr][nc] = True
                        stack.append((nr, nc))
            if not touches_edge:
                for rr, rc in region:
                    board[rr][rc] = "X"`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 24, 25, 26, 30, 31, 32],
    vars: { touches_edge: 'touchesEdge' },
    watch: ['touches_edge', 'region', 'stack'],
    iterationColumns: ['r', 'board[r]'],
  },
  watch: ['touchesEdge', 'region', 'stack'],
  iterationColumns: ['r', 'board[r]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const input = ctx.input.board as Value[][];
    const region = keySet(v.region);
    const pending = keySet(v.stack);
    const g = gridView('board-cells', v.board as Value[][], {
      label: 'board',
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
      state: (r, c, x) => {
        if (pending.has(cellKey(r, c))) return 'compare';
        if (region.has(cellKey(r, c))) return v.touchesEdge ? 'active' : 'mismatch';
        if (input[r][c] === 'O' && x === 'X') return 'mismatch';
        if (x === 'X') return 'dim';
        return undefined;
      },
    });
    pointCell(g, 'cr,cc', v.cr as number | undefined, v.cc as number | undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === 24 && ctx.kind === 'test') markCell(g, v.nr as number, v.nc as number, ctx.cond ? 'compare' : 'dim');
    if (ctx.line === 19) message = { text: `(${v.cr}, ${v.cc}) is on the edge: this region is safe`, tone: 'info' };
    if (ctx.line === 30 && ctx.kind === 'test') {
      message = ctx.cond
        ? { text: 'The region never touched the edge: capture it', tone: 'warning' }
        : { text: 'The region touches the edge: keep it', tone: 'success' };
    }
    return visual(ctx, [g, cellList('region-cells', v.region, 'region'), cellList('stack-cells', v.stack, 'stack (top is the right end)')], message);
  },
};

// ════════════════════════════ Solution 2: Mark from the border ════════════════════════════
const fromBorder: SolutionSource = {
  name: 'Mark from the border',
  approach:
    'Only regions that touch the edge survive. So start from every "O" on the edge and mark everything it reaches as "T" (temporary). ' +
    'Then one last scan: an "O" still left was never reached from the edge, so it becomes "X"; every "T" becomes "O" again.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for the stack' },
  functionName: 'solve',
  output: 'board',
  code: `function solve(board) {
    const rows = board.length;
    const cols = board[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const stack = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const border = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
            if (border && board[r][c] === 'O') {
                board[r][c] = 'T';
                stack.push([r, c]);
            }
        }
    }
    while (stack.length > 0) {
        const [cr, cc] = stack.pop();
        for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && board[nr][nc] === 'O') {
                board[nr][nc] = 'T';
                stack.push([nr, nc]);
            }
        }
    }
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (board[r][c] === 'O') {
                board[r][c] = 'X';
            } else if (board[r][c] === 'T') {
                board[r][c] = 'O';
            }
        }
    }
}`,
  python: {
    functionName: 'solve',
    code: `def solve(board: list[list[str]]) -> None:
    rows, cols = len(board), len(board[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    stack = []
    for r in range(rows):
        for c in range(cols):
            border = r in (0, rows - 1) or c in (0, cols - 1)
            if border and board[r][c] == "O":
                board[r][c] = "T"
                stack.append((r, c))
    while stack:
        cr, cc = stack.pop()
        for dr, dc in dirs:
            nr, nc = cr + dr, cc + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and board[nr][nc] == "O"):
                board[nr][nc] = "T"
                stack.append((nr, nc))
    for r in range(rows):
        for c in range(cols):
            if board[r][c] == "O":
                board[r][c] = "X"
            elif board[r][c] == "T":
                board[r][c] = "O"`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 15, 16, 17, 18, 20, 20, 21, 22, 26, 27, 28, 29, 30, 31],
    watch: ['stack', 'board[r]'],
    iterationColumns: ['r', 'board[r]'],
  },
  watch: ['stack', 'board[r]'],
  iterationColumns: ['r', 'board[r]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const input = ctx.input.board as Value[][];
    const pending = keySet(v.stack);
    const scanning = v.cr === undefined;
    const g = gridView('board-cells', v.board as Value[][], {
      label: 'board ("T": reached from the edge)',
      at: scanning ? { r: v.r as number | undefined, c: v.c as number | undefined } : { r: v.cr as number, c: v.cc as number },
      atName: scanning ? 'r,c' : 'cr,cc',
      state: (r, c, x) => {
        if (pending.has(cellKey(r, c))) return 'compare';
        if (x === 'T') return 'match';
        if (input[r][c] === 'O' && x === 'X') return 'mismatch';
        if (x === 'X') return 'dim';
        return undefined;
      },
    });
    let message: Visual['message'];
    if (ctx.line === 19) pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
    if (ctx.line === 20 && ctx.kind === 'test') {
      markCell(g, v.nr as number, v.nc as number, ctx.cond ? 'compare' : 'dim');
      pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
    }
    if (ctx.line === 29) message = { text: `(${v.r}, ${v.c}) was never reached from the edge: capture it`, tone: 'warning' };
    if (ctx.line === 31) message = { text: `(${v.r}, ${v.c}) was reached from the edge: back to "O"`, tone: 'success' };
    return visual(ctx, [g, cellList('stack-cells', v.stack, 'stack (top is the right end)')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const surroundedRegions = defineProblem({
  id: 'surrounded-regions',
  title: 'Surrounded Regions',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/surrounded-regions',
  description:
    'You are given an m × n board of "X" and "O". A region is a group of "O" cells connected up, down, left or right. ' +
    'Capture every region that does not touch the edge of the board: change all its "O" cells to "X". Change the board in place; return nothing.',
  solutions: [eachRegion, fromBorder],
});
