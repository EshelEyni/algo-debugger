import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, gridView, markCell, pointCell, visual } from './draw';
import { listOfLists } from './lists';

/*
 * N-Queens (NeetCode 150 · Backtracking)
 * Place n queens on an n × n board so that no two share a row, a column or a diagonal.
 * Each row gets exactly one queen, so a placement is a list: queens[row] = the queen's column.
 *
 * Two solutions:
 * - Check the board:  for each new queen, a helper checks it against every queen above (O(n) per check)
 * - Sets of attacks:  Sets remember the used columns and diagonals (row - col and row + col), so each check is O(1)
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [4],
    expected: [
      ['.Q..', '...Q', 'Q...', '..Q.'],
      ['..Q.', 'Q...', '...Q', '.Q..'],
    ],
  },
  { name: 'Example 2', args: [1], expected: [['Q']] },
];

const BOARD_LINE = `res.push(queens.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1)));`;

/** The board: queens from `queens`, the square being tried (green: safe, red: attacked). */
function board(ctx: StepContext, queens: number[], tryRow: number | undefined, tryCol: number | undefined, ok: boolean | undefined) {
  const n = ctx.vars.n as number;
  const rows = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (queens[r] === c ? 'Q' : '·')));
  const g = gridView('board-cells', rows, { label: 'board', state: (_r, _c, x) => (x === 'Q' ? 'compare' : undefined) });
  // The loop ends with col = -1: nothing to try then.
  if (tryRow !== undefined && tryCol !== undefined && tryRow < n && tryCol >= 0 && tryCol < n) {
    pointCell(g, 'try', tryRow, tryCol, 'blue');
    g.lifted = [{ r: tryRow, c: tryCol }];
    if (ok !== undefined) markCell(g, tryRow, tryCol, ok ? 'match' : 'mismatch');
  }
  return g;
}

// ════════════════════════════ Solution 1: Check the board ════════════════════════════
const checkBoard: SolutionSource = {
  name: 'Check the board',
  approach:
    'A stack holds partial placements (queens[row] = column) for the first rows. Pop one. If it has n queens, record the board. ' +
    'Otherwise try every column for the next row, and push the longer placement when safe() says no queen above attacks that square: ' +
    'not the same column, and not the same diagonal (the column distance equals the row distance).',
  complexity: { time: 'O(n! · n)', space: 'O(n) per placement' },
  functionName: 'solveNQueens',
  code: `function solveNQueens(n) {
    const res = [];
    const stack = [[]];
    while (stack.length > 0) {
        const queens = stack.pop();
        const row = queens.length;
        if (row === n) {
            ${BOARD_LINE}
            continue;
        }
        for (let col = n - 1; col >= 0; col--) {
            if (safe(queens, row, col)) {
                stack.push([...queens, col]);
            }
        }
    }
    return res;
}

// True when a queen at (row, col) is not attacked by the queens above it.
function safe(queens, row, col) {
    for (let r = 0; r < row; r++) {
        const c = queens[r];
        if (c === col || Math.abs(c - col) === row - r) {
            return false;
        }
    }
    return true;
}`,
  python: {
    functionName: 'solve_n_queens',
    code: `def solve_n_queens(n: int) -> list[list[str]]:
    res = []
    stack = [[]]
    while stack:
        queens = stack.pop()
        row = len(queens)
        if row == n:
            res.append(["." * c + "Q" + "." * (n - c - 1) for c in queens])
            continue
        for col in reversed(range(n)):
            if safe(queens, row, col):
                stack.append(queens + [col])
    return res


# True when a queen at (row, col) is not attacked by the queens above it.
def safe(queens: list[int], row: int, col: int) -> bool:
    for r, c in enumerate(queens):
        if c == col or abs(c - col) == row - r:
            return False
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 17, 0, 0, 0, 0, 0, 0, 0, 0],
    watch: ['queens', 'row', 'col'],
    iterationColumns: ['queens', 'row'],
  },
  watch: ['queens', 'row', 'col'],
  iterationColumns: ['queens', 'row'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const queens = (v.queens as number[] | undefined) ?? [];
    const test = ctx.line === 12 && ctx.kind === 'test';
    const g = board(ctx, queens, v.row as number | undefined, v.col as number | undefined, test ? ctx.cond : undefined);
    let message: Visual['message'];
    if (test) message = ctx.cond ? { text: `(${v.row}, ${v.col}) is safe`, tone: 'success' } : { text: `(${v.row}, ${v.col}) is attacked`, tone: 'warning' };
    if (ctx.line === 8) message = { text: `${v.n} queens placed: a solution`, tone: 'success' };
    const stack = v.stack as Value[] | undefined;
    return visual(ctx, [g, listOfLists('stack', stack, 'stack of placements (top →): queens[row] = col'), listOfLists('res', v.res as Value[], 'res', ctx.line === 9)], message);
  },
};

// ════════════════════════════ Solution 2: Sets of attacks ════════════════════════════
const sets: SolutionSource = {
  name: 'Sets of attacks',
  approach:
    'Keep one placement on the board (queens) and three Sets: used columns, used diagonals (row - col is the same along a "\\" diagonal), ' +
    'and used anti-diagonals (row + col is the same along a "/"). A stack item [row, col, leaving] tries a queen at (row, col). ' +
    'If a Set already has its column or a diagonal, skip it. Otherwise place it, and push a "leaving" item that removes it later, ' +
    'after every placement below it is explored, like a return in recursion.',
  complexity: { time: 'O(n!)', space: 'O(n²)' },
  functionName: 'solveNQueens',
  code: `function solveNQueens(n) {
    const res = [];
    const queens = [];
    const cols = new Set();
    const diag = new Set();
    const anti = new Set();
    const stack = [];
    for (let c = n - 1; c >= 0; c--) {
        stack.push([0, c, false]);
    }
    while (stack.length > 0) {
        const [row, col, leaving] = stack.pop();
        if (leaving) {
            queens.pop();
            cols.delete(col);
            diag.delete(row - col);
            anti.delete(row + col);
            continue;
        }
        if (cols.has(col) || diag.has(row - col) || anti.has(row + col)) {
            continue;
        }
        queens.push(col);
        cols.add(col);
        diag.add(row - col);
        anti.add(row + col);
        stack.push([row, col, true]);
        if (row === n - 1) {
            ${BOARD_LINE}
            continue;
        }
        for (let c = n - 1; c >= 0; c--) {
            stack.push([row + 1, c, false]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'solve_n_queens',
    approach:
      'Keep one placement on the board (queens) and three sets: used columns, used diagonals (row - col is the same along a "\\" diagonal), ' +
      'and used anti-diagonals (row + col is the same along a "/"). A stack item (row, col, leaving) tries a queen at (row, col). ' +
      'If a set already has its column or a diagonal, skip it. Otherwise place it, and add a "leaving" item that removes it later, ' +
      'after every placement below it is explored, like a return in recursion.',
    code: `def solve_n_queens(n: int) -> list[list[str]]:
    res = []
    queens = []
    cols = set()
    diag = set()
    anti = set()
    stack = []
    for c in reversed(range(n)):
        stack.append((0, c, False))
    while stack:
        row, col, leaving = stack.pop()
        if leaving:
            queens.pop()
            cols.remove(col)
            diag.remove(row - col)
            anti.remove(row + col)
            continue
        if col in cols or row - col in diag or row + col in anti:
            continue
        queens.append(col)
        cols.add(col)
        diag.add(row - col)
        anti.add(row + col)
        stack.append((row, col, True))
        if row == n - 1:
            res.append(["." * c + "Q" + "." * (n - c - 1) for c in queens])
            continue
        for c in reversed(range(n)):
            stack.append((row + 1, c, False))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30, 32, 33, 36],
    watch: ['row', 'col', 'cols', 'diag', 'anti'],
    iterationColumns: ['row', 'col', 'queens'],
  },
  watch: ['row', 'col', 'cols', 'diag', 'anti'],
  iterationColumns: ['row', 'col', 'queens'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const queens = (v.queens as number[] | undefined) ?? [];
    const test = ctx.line === 20 && ctx.kind === 'test';
    const g = board(ctx, queens, v.row as number | undefined, v.col as number | undefined, test ? !ctx.cond : undefined);
    let message: Visual['message'];
    if (test) {
      const why = (v.cols as Set<Value>).has(v.col) ? 'its column' : (v.diag as Set<Value>).has((v.row as number) - (v.col as number)) ? 'its \\ diagonal' : 'its / diagonal';
      message = ctx.cond ? { text: `(${v.row}, ${v.col}): ${why} is taken`, tone: 'warning' } : { text: `(${v.row}, ${v.col}) is safe: place a queen`, tone: 'success' };
    }
    if (ctx.line === 14) message = { text: `Done exploring below (${v.row}, ${v.col}): remove that queen`, tone: 'info' };
    if (ctx.line === 29) message = { text: `${v.n} queens placed: a solution`, tone: 'success' };
    const sets = ['cols', 'diag', 'anti'].map((name) => (v[name] instanceof Set ? { ...array(`${name}-set`, [...(v[name] as Set<Value>)], name), compact: true } : undefined));
    return visual(ctx, [g, ...sets, listOfLists('res', v.res as Value[], 'res', ctx.line === 30)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const nQueens = defineProblem({
  id: 'n-queens',
  title: 'N-Queens',
  difficulty: 'Hard',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/n-queens',
  description:
    'Place n queens on an n × n chessboard so that no two queens attack each other (no two share a row, a column or a diagonal). ' +
    'Return all distinct solutions. Each solution is a list of n strings, one per row, with "Q" for a queen and "." for an empty square.',
  solutions: [checkBoard, sets],
});
