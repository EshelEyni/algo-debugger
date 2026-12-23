import type { ArrayVisual, CellState, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';

/*
 * Valid Sudoku (NeetCode 150 · Arrays & Hashing)
 * Two solutions. Both visit every cell once and remember which digits each row, column
 * and 3×3 box already holds:
 * - Hash sets: one Set per row, column and box
 * - Bitmask:   one number per row, column and box, where bit d - 1 means "digit d is here"
 *
 * The board is drawn as 9 arrays, one per row. Box b covers rows 3·⌊b/3⌋.. and columns 3·(b % 3)..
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
const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));
const boxOf = (r: number, c: number) => Math.floor(r / 3) * 3 + Math.floor(c / 3);

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${ctx.returned}`, tone: ctx.returned ? 'success' : 'danger' };
}

/**
 * The board, one array per row, with the current cell (r, c) marked. The label of row r says r and c.
 * While the duplicate check runs (`checkLine`), the cells of the same row, column and box that hold a digit
 * turn yellow, and a cell with the same digit turns red.
 */
function boardVisual(ctx: StepContext, checkLine: number): ArrayVisual[] {
  const board = ctx.vars.board as string[][];
  const r = ctx.vars.r as number | undefined;
  const c = ctx.vars.c as number | undefined;
  const here = r !== undefined && c !== undefined && r < 9 && c < 9;
  const checking = here && ctx.line === checkLine;
  const failed = here && ctx.line === checkLine + 1;
  const val = here ? board[r][c] : undefined;
  return board.map((row, rr) => {
    const current = here && rr === r;
    const arr: ArrayVisual = { id: `board-${rr}`, label: current ? `board[${rr}]  ← r = ${r}, c = ${c}` : `board[${rr}]`, values: row, compact: true };
    const list: [number, CellState][] = [];
    row.forEach((v, cc) => {
      if (v === '.') list.push([cc, 'dim']);
      else if (here && (rr < r! || (rr === r && cc < c!))) list.push([cc, 'done']);
    });
    if (here && (checking || failed)) {
      row.forEach((v, cc) => {
        const peer = rr === r || cc === c || boxOf(rr, cc) === boxOf(r!, c!);
        if (!peer || v === '.' || (rr === r && cc === c)) return;
        list.push([cc, v === val ? 'mismatch' : 'compare']);
      });
    }
    if (current) {
      list.push([c!, failed ? 'mismatch' : 'active']);
      if (val !== '.') arr.lifted = [c!];
    }
    arr.cells = cells(list);
    return arr;
  });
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
    const arrays = boardVisual(ctx, 12);
    const r = ctx.vars.r as number | undefined;
    const c = ctx.vars.c as number | undefined;
    const val = ctx.vars.val as string | undefined;
    const box = ctx.vars.box as number | undefined;
    const rows = ctx.vars.rows as Set<Value>[] | undefined;
    const cols = ctx.vars.cols as Set<Value>[] | undefined;
    const boxes = ctx.vars.boxes as Set<Value>[] | undefined;
    // The three Sets of the current cell, each drawn as its digits.
    const setRow = (id: string, set: Set<Value> | undefined) => {
      if (!set) return;
      const values = [...set];
      const arr: ArrayVisual = { id, label: id, values, ids: values.map(String), compact: true };
      const hit = val === undefined ? -1 : values.indexOf(val);
      if (ctx.line >= 12 && ctx.line <= 13 && hit >= 0) {
        arr.cells = cells([[hit, 'mismatch']]);
        arr.lifted = [hit];
      }
      arrays.push(arr);
    };
    if (r !== undefined && c !== undefined && r < 9 && c < 9 && rows && cols && boxes) {
      setRow(`rows[${r}]`, rows[r]);
      setRow(`cols[${c}]`, cols[c]);
      if (box !== undefined) setRow(`boxes[${box}]`, boxes[box]);
    }
    let message: Visual['message'];
    if (ctx.kind === 'test' && ctx.line === 12) {
      message = ctx.cond ? { text: `${val} is already there`, tone: 'danger' } : { text: `${val} is new here`, tone: 'info' };
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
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
    const arrays = boardVisual(ctx, 12);
    const board = ctx.vars.board as string[][];
    const r = ctx.vars.r as number | undefined;
    const c = ctx.vars.c as number | undefined;
    const box = ctx.vars.box as number | undefined;
    const bit = ctx.vars.bit as number | undefined;
    const rows = ctx.vars.rows as number[] | undefined;
    const cols = ctx.vars.cols as number[] | undefined;
    const boxes = ctx.vars.boxes as number[] | undefined;
    const here = r !== undefined && c !== undefined && r < 9 && c < 9;
    const digit = here && bit !== undefined && board[r][c] !== '.' ? Math.log2(bit) : undefined;
    // A mask drawn as 9 bits, digit 1 on the left. The current digit's bit is yellow, or red if it is already set.
    const bitsRow = (id: string, mask: number | undefined) => {
      if (mask === undefined) return;
      const values = DIGITS.map((_, d) => (mask >> d) & 1);
      const arr: ArrayVisual = { id, label: `${id} = ${mask}`, values, indexLabels: DIGITS, compact: true };
      const list: [number, CellState][] = values.flatMap((b, d): [number, CellState][] => (b ? [] : [[d, 'dim']]));
      if (digit !== undefined && ctx.line >= 10 && ctx.line <= 13) {
        list.push([digit, values[digit] ? 'mismatch' : 'compare']);
        arr.lifted = [digit];
      }
      arr.cells = cells(list);
      arrays.push(arr);
    };
    if (here && rows && cols && boxes) {
      if (bit !== undefined) bitsRow('bit', bit);
      bitsRow(`rows[${r}]`, rows[r]);
      bitsRow(`cols[${c}]`, cols[c]);
      if (box !== undefined) bitsRow(`boxes[${box}]`, boxes[box]);
    }
    let message: Visual['message'];
    if (ctx.kind === 'test' && ctx.line === 12 && digit !== undefined) {
      message = ctx.cond ? { text: `Bit for ${digit + 1} is already set`, tone: 'danger' } : { text: `${digit + 1} is new here`, tone: 'info' };
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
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
