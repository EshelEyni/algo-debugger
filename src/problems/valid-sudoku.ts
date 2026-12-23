import type { CellState, GridVisual, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';

/*
 * Valid Sudoku (NeetCode 150 · Arrays & Hashing)
 * Two solutions. Both visit every cell once and remember which digits each row, column
 * and 3×3 box already holds:
 * - Hash sets: one Set per row, column and box
 * - Bitmask:   one number per row, column and box, where bit d - 1 means "digit d is here"
 *
 * The board is drawn as one Sudoku board. Beside it, a small grid shows what the code remembers
 * about the current row, column and box. Box b covers rows 3·⌊b/3⌋.. and columns 3·(b % 3)..
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const BOARD_1 = [
  ['1', '2', '.', '.', '3', '.', '.', '.', '.'],
  ['4', '.', '.', '5', '.', '.', '.', '.', '.'],
  ['.', '9', '8', '.', '.', '.', '.', '.', '3'],
  ['5', '.', '.', '.', '6', '.', '.', '.', '4'],
  ['.', '.', '.', '8', '.', '3', '.', '.', '5'],
  ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
  ['.', '.', '.', '.', '.', '.', '2', '.', '.'],
  ['.', '.', '.', '4', '1', '9', '.', '.', '8'],
  ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
];
// The same board, but row 2 has a second '1' in the top-left box.
const BOARD_2 = BOARD_1.map((row, r) => (r === 2 ? ['.', '9', '1', '.', '.', '.', '.', '.', '3'] : row));

const CASES = [
  { name: 'Example 1', args: [BOARD_1], expected: true },
  { name: 'Example 2', args: [BOARD_2], expected: false },
];

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const boxOf = (r: number, c: number) => Math.floor(r / 3) * 3 + Math.floor(c / 3);

/** The lines of the duplicate check and its answer. They are the same in both solutions. */
const CHECK = 12;
const RETURN_FALSE = 13;

type Cell = { r: number; c: number };
const boardOf = (ctx: StepContext) => ctx.vars.board as string[][];
/** True when the last pass of a loop is over. The loop variable is then one past the end (or, in Python, still at it). */
const loopEnds = (ctx: StepContext) => ctx.kind === 'loop' && !ctx.cond;

/** What two cells share, e.g. ["row 2", "box 0"]. */
function sharedUnits(a: Cell, b: Cell): string[] {
  const units: string[] = [];
  if (a.r === b.r) units.push(`row ${a.r}`);
  if (a.c === b.c) units.push(`column ${a.c}`);
  if (boxOf(a.r, a.c) === boxOf(b.r, b.c)) units.push(`box ${boxOf(a.r, a.c)}`);
  return units;
}

/** The digits the code already read in the row, column and box of `at`. The code compares `at` with these. */
function earlierPeers(board: string[][], at: Cell): Cell[] {
  return board
    .flatMap((row, r) => row.map((_, c) => ({ r, c })))
    .filter((p) => board[p.r][p.c] !== '.' && (p.r < at.r || (p.r === at.r && p.c < at.c)) && sharedUnits(at, p).length > 0);
}

/** The earlier cells with the same digit as `at`. */
const clashes = (board: string[][], at: Cell) => earlierPeers(board, at).filter((p) => board[p.r][p.c] === board[at.r][at.c]);

/** Where the digit at `at` already is, e.g. "row 2 and box 0". */
const clashUnits = (board: string[][], at: Cell) =>
  [...new Set(clashes(board, at).flatMap((p) => sharedUnits(at, p)))].join(' and ');

/** The cell the code is on. After "return false", r and c are gone, so it is found again: the first cell that clashes. */
function currentCell(ctx: StepContext): Cell | undefined {
  const board = boardOf(ctx);
  if (ctx.done && ctx.returned === false) {
    return board.flatMap((row, r) => row.map((_, c) => ({ r, c }))).find((at) => clashes(board, at).length > 0);
  }
  const r = ctx.vars.r as number | undefined;
  const c = ctx.vars.c as number | undefined;
  return r === undefined || c === undefined || loopEnds(ctx) ? undefined : { r, c };
}

/**
 * The board. The current cell is blue. Its row, column and box have a lighter background.
 * Digits the code has not read yet are gray. During the check, the digits it is compared with are yellow.
 * When one of them is the same digit, both cells are red.
 */
function boardGrid(ctx: StepContext): GridVisual {
  const board = boardOf(ctx);
  const at = currentCell(ctx);
  const checking = ctx.line === CHECK || ctx.line === RETURN_FALSE || ctx.done;
  const r = at?.r ?? (ctx.vars.r as number | undefined);
  // After the loops, r is gone and every digit was read. Lines 1 to 4 come before them.
  const wasRead = (p: Cell) => {
    if (r === undefined) return ctx.line > RETURN_FALSE;
    return p.r < r || (p.r === r && (loopEnds(ctx) || p.c < (at?.c ?? 0)));
  };

  const states = new Map<string, CellState>();
  const mark = (p: Cell, state: CellState) => states.set(`${p.r},${p.c}`, state);
  const shaded: Cell[] = [];
  board.forEach((row, rr) =>
    row.forEach((v, cc) => {
      const p = { r: rr, c: cc };
      if (at && sharedUnits(at, p).length > 0) shaded.push(p);
      if (v === '.') return;
      if (ctx.done && ctx.returned === true) mark(p, 'match');
      else if (!wasRead(p)) mark(p, 'dim');
    }),
  );
  if (at) {
    const filled = checking && board[at.r][at.c] !== '.';
    const same = filled ? clashes(board, at) : [];
    if (filled) earlierPeers(board, at).forEach((p) => mark(p, 'compare'));
    same.forEach((p) => mark(p, 'mismatch'));
    mark(at, same.length > 0 ? 'mismatch' : 'active');
  }
  let label = 'board';
  if (ctx.done) label = at ? `board: two ${board[at.r][at.c]}s in ${clashUnits(board, at)}` : 'board: no digit repeats';
  return {
    id: 'board',
    label,
    box: 3,
    rows: board.map((row) => row.map((v) => (v === '.' ? '' : v))),
    cells: [...states].map(([key, state]) => {
      const [cr, cc] = key.split(',').map(Number);
      return { r: cr, c: cc, state };
    }),
    shaded,
  };
}

/**
 * What the code remembers about the current row, column and box: one line each, and one slot per digit.
 * `has` reads the real Set or bitmask. `show` gives the text of a slot.
 * The slot of the current digit is blue when it is free, red when the digit is already there, and green when it was just added.
 */
function memoryGrid<T>(
  ctx: StepContext,
  label: string,
  has: (unit: T, digit: number) => boolean,
  show: (on: boolean, digit: number) => Value,
): GridVisual {
  const at = currentCell(ctx);
  const digit = at && ctx.line > 10 ? Number(boardOf(ctx)[at.r][at.c]) : undefined;
  const units: [string, number | undefined][] = [
    ['rows', at?.r],
    ['cols', at?.c],
    ['boxes', at && boxOf(at.r, at.c)],
  ];
  const cells: GridVisual['cells'] = [];
  const rows = units.map(([name, index], line) => {
    const unit = index === undefined ? undefined : (ctx.vars[name] as T[] | undefined)?.[index];
    return DIGITS.map((_, c): Value => {
      if (unit === undefined) return '';
      const on = has(unit, c + 1);
      if (c + 1 === digit) cells.push({ r: line, c, state: !on ? 'active' : ctx.line <= RETURN_FALSE ? 'mismatch' : 'match' });
      else if (!on) cells.push({ r: line, c, state: 'dim' });
      return show(on, c + 1);
    });
  });
  return {
    id: 'memory',
    label,
    compact: true,
    rows,
    rowLabels: units.map(([name, index]) => (index === undefined ? name : `${name}[${index}]`)),
    colLabels: DIGITS,
    cells,
  };
}

/** The result of the check, and the answer at the end. The board's label then gives the reason. */
function messageOf(ctx: StepContext): Visual['message'] {
  if (ctx.done) return { text: `Returned ${ctx.returned}`, tone: ctx.returned ? 'success' : 'danger' };
  const at = currentCell(ctx);
  if (!at) return undefined;
  const board = boardOf(ctx);
  const val = board[at.r][at.c];
  if (ctx.line === RETURN_FALSE || (ctx.line === CHECK && ctx.cond)) {
    return { text: `${val} is already in ${clashUnits(board, at)}`, tone: 'danger' };
  }
  if (ctx.line === CHECK) return { text: `${val} is new in its row, column and box`, tone: 'info' };
  return undefined;
}

/** The board, with the memory beside it. The last step has only the board and the answer. */
function draw(ctx: StepContext, memory: GridVisual): Visual {
  const message = messageOf(ctx);
  return { arrays: [], grids: ctx.done ? [boardGrid(ctx)] : [boardGrid(ctx), memory], ...(message && { message }) };
}

// ════════════════════════════ Solution 1: Hash sets ════════════════════════════
const hashSets: SolutionSource = {
  name: 'Hash sets',
  approach:
    'Keep 9 Sets for the rows, 9 for the columns and 9 for the boxes. Visit every cell. Skip empty cells. ' +
    'The box of cell (r, c) is ⌊r / 3⌋ * 3 + ⌊c / 3⌋. If the digit is already in its row, column or box Set, ' +
    'the board is invalid. If not, add it to all three Sets.',
  complexity: { time: 'O(n²) for an n × n board (81 cells)', space: 'O(n²)' },
  functionName: 'isValidSudoku',
  code: `function isValidSudoku(board) {
    const rows = Array.from({ length: 9 }, () => new Set());
    const cols = Array.from({ length: 9 }, () => new Set());
    const boxes = Array.from({ length: 9 }, () => new Set());
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const val = board[r][c];
            if (val === '.') {
                continue;
            }
            const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);
            if (rows[r].has(val) || cols[c].has(val) || boxes[box].has(val)) {
                return false;
            }
            rows[r].add(val);
            cols[c].add(val);
            boxes[box].add(val);
        }
    }
    return true;
}`,
  python: {
    functionName: 'is_valid_sudoku',
    approach:
      'Keep 9 sets for the rows, 9 for the columns and 9 for the boxes. Visit every cell. Skip empty cells. ' +
      'The box of cell (r, c) is (r // 3) * 3 + c // 3, where // drops the fraction. ' +
      'If the digit is already in its row, column or box set, the board is invalid. If not, add it to all three sets.',
    code: `def is_valid_sudoku(board: list[list[str]]) -> bool:
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    for r in range(9):
        for c in range(9):
            val = board[r][c]
            if val == ".":
                continue
            box = (r // 3) * 3 + c // 3
            if val in rows[r] or val in cols[c] or val in boxes[box]:
                return False
            rows[r].add(val)
            cols[c].add(val)
            boxes[box].add(val)
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 17, 20],
    watch: ['val', 'box', 'rows[r]', 'boxes[box]'],
    iterationColumns: ['r', 'rows[r]'],
  },
  watch: ['val', 'box', 'rows[r]', 'boxes[box]'],
  iterationColumns: ['r', 'rows[r]'],
  cases: CASES,
  visualize(ctx) {
    const has = (set: Set<Value>, digit: number) => set.has(String(digit));
    return draw(ctx, memoryGrid(ctx, 'Digits in the Sets', has, (on, digit) => (on ? digit : '')));
  },
};

// ════════════════════════════ Solution 2: Bitmask ════════════════════════════
const bitmask: SolutionSource = {
  name: 'Bitmask',
  approach:
    'A row can only hold the digits 1 to 9, so 9 bits are enough to remember them. For digit d, use bit = 1 << (d - 1). ' +
    'rows[r] & bit is not 0 if the row already has d. rows[r] |= bit adds d. ' +
    'It is the same idea as the Sets, but each row, column and box is one small number.',
  complexity: { time: 'O(n²) for an n × n board (81 cells)', space: 'O(n)' },
  functionName: 'isValidSudoku',
  code: `function isValidSudoku(board) {
    const rows = new Array(9).fill(0);
    const cols = new Array(9).fill(0);
    const boxes = new Array(9).fill(0);
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === '.') {
                continue;
            }
            const bit = 1 << (Number(board[r][c]) - 1);
            const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);
            if ((rows[r] & bit) || (cols[c] & bit) || (boxes[box] & bit)) {
                return false;
            }
            rows[r] |= bit;
            cols[c] |= bit;
            boxes[box] |= bit;
        }
    }
    return true;
}`,
  python: {
    functionName: 'is_valid_sudoku',
    code: `def is_valid_sudoku(board: list[list[str]]) -> bool:
    rows = [0] * 9
    cols = [0] * 9
    boxes = [0] * 9
    for r in range(9):
        for c in range(9):
            if board[r][c] == ".":
                continue
            bit = 1 << (int(board[r][c]) - 1)
            box = (r // 3) * 3 + c // 3
            if rows[r] & bit or cols[c] & bit or boxes[box] & bit:
                return False
            rows[r] |= bit
            cols[c] |= bit
            boxes[box] |= bit
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17, 20],
    watch: ['board[r][c]', 'bin(bit)', 'bin(rows[r])', 'boxes[box]'],
    iterationColumns: ['r', 'bin(rows[r])'],
  },
  watch: ['board[r][c]', 'bit.toString(2)', 'rows[r].toString(2)', 'boxes[box]'],
  iterationColumns: ['r', 'rows[r].toString(2)'],
  cases: CASES,
  visualize(ctx) {
    const has = (mask: number, digit: number) => ((mask >> (digit - 1)) & 1) === 1;
    const memory = memoryGrid(ctx, 'One bit per digit', has, (on) => (on ? 1 : 0));
    // The bit of the current digit goes above the three masks it is compared with.
    const bit = ctx.vars.bit as number | undefined;
    const bits = DIGITS.map((_, c): Value => (bit === undefined ? '' : has(bit, c + 1) ? 1 : 0));
    const bitCells = bits.flatMap((b, c) => (b === '' ? [] : [{ r: 0, c, state: (b ? 'active' : 'dim') as CellState }]));
    return draw(ctx, {
      ...memory,
      rows: [bits, ...memory.rows],
      rowLabels: ['bit', ...memory.rowLabels!],
      cells: [...bitCells, ...memory.cells!.map((x) => ({ ...x, r: x.r + 1 }))],
    });
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const validSudoku = defineProblem({
  id: 'valid-sudoku',
  title: 'Valid Sudoku',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/valid-sudoku',
  description:
    'You are given a 9 x 9 Sudoku board. The board is valid if each row, each column, and each of the nine 3 x 3 sub-boxes ' +
    'holds the digits 1-9 without duplicates. Empty cells are ".". Return true if the board is valid, otherwise false. ' +
    'A board does not need to be full or solvable to be valid.',
  solutions: [hashSets, bitmask],
});
