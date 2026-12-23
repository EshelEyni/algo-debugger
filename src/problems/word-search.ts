import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, gridView, lift, mark, markCell, pointCell, pointer, range, visual } from './draw';
import { copyGrid } from './grids';

/*
 * Word Search (NeetCode 150 · Backtracking)
 * Can the word be traced through side-by-side cells, using each cell at most once?
 * Try every cell as the start, and search depth first from it.
 *
 * Two solutions:
 * - Copy the path:            each stack item carries the list of cells it used (simple, but copies the list each step)
 * - Mark in place, then undo: mark used cells with "#" on the board itself; a "leaving" item puts the letter back afterwards
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const BOARD = [
  ['A', 'B', 'C', 'D'],
  ['S', 'A', 'A', 'T'],
  ['A', 'C', 'A', 'E'],
];
const cases = () => [
  { name: 'Example 1', args: [copyGrid(BOARD), 'CAT'], expected: true },
  { name: 'Example 2', args: [copyGrid(BOARD), 'BAT'], expected: false },
  { name: 'A longer path', args: [copyGrid(BOARD), 'BCDTE'], expected: true },
];

/** The board (used cells yellow), the cell being checked, the start cell, and the word with k. */
function draw(ctx: StepContext, used: (r: number, c: number, v: Value) => boolean, checkLine: number): Visual {
  const v = ctx.vars;
  const g = gridView('board-cells', v.board as Value[][], { label: 'board', state: (r, c, x) => (used(r, c, x) ? 'compare' : undefined) });
  const rows = (v.board as Value[][]).length;
  const cols = (v.board as Value[][])[0].length;
  const i = v.i as number | undefined;
  const j = v.j as number | undefined;
  if (i !== undefined && j !== undefined && i >= 0 && j >= 0 && i < rows && j < cols) {
    pointCell(g, 'i,j', i, j, 'blue');
    g.lifted = [{ r: i, c: j }];
  }
  pointCell(g, 'start', v.r as number | undefined, v.c as number | undefined, 'purple');
  const w = array('word-letters', (v.word as string).split(''), `word "${v.word}"`);
  const k = v.k as number | undefined;
  if (k !== undefined) {
    mark(w, [...range(0, k, 'match'), [k, 'active']]);
    pointer(w, 'k', k, 'blue');
    lift(w, k);
  }
  let message: Visual['message'];
  if (ctx.line === checkLine && ctx.kind === 'test' && i !== undefined) {
    const inside = i >= 0 && j! >= 0 && i < rows && j! < cols;
    if (ctx.cond) message = { text: inside ? `(${i}, ${j}) can not be "${(v.word as string)[k!]}" here` : `(${i}, ${j}) is outside the board`, tone: 'warning' };
    else message = { text: `(${i}, ${j}) matches "${(v.word as string)[k!]}"`, tone: 'success' };
    if (inside) markCell(g, i, j!, ctx.cond ? 'mismatch' : 'match');
  }
  return visual(ctx, [g, w], message);
}

// ════════════════════════════ Solution 1: Copy the path ════════════════════════════
const copyPath: SolutionSource = {
  name: 'Copy the path',
  approach:
    'From each start cell, run a depth-first search with a stack of [i, j, k, path]: cell (i, j) should hold word[k], and path lists ' +
    'the cells used before it (as i * cols + j). A cell outside the board, with the wrong letter, or already on the path ends that branch. ' +
    'Matching the last letter means the word is there. Each new item copies the path, which costs O(L).',
  complexity: { time: 'O(m · n · 4^L · L)', space: 'O(L²) per branch' },
  functionName: 'exist',
  code: `function exist(board, word) {
    const rows = board.length;
    const cols = board[0].length;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const stack = [[r, c, 0, []]];
            while (stack.length > 0) {
                const [i, j, k, path] = stack.pop();
                if (i < 0 || j < 0 || i >= rows || j >= cols || board[i][j] !== word[k] || path.includes(i * cols + j)) {
                    continue;
                }
                if (k === word.length - 1) {
                    return true;
                }
                const next = [...path, i * cols + j];
                stack.push([i + 1, j, k + 1, next], [i - 1, j, k + 1, next], [i, j + 1, k + 1, next], [i, j - 1, k + 1, next]);
            }
        }
    }
    return false;
}`,
  python: {
    functionName: 'exist',
    approach:
      'From each start cell, run a depth-first search with a stack of (i, j, k, path): cell (i, j) should hold word[k], and path lists ' +
      'the cells used before it, as (row, column) tuples. A cell outside the board, with the wrong letter, or already on the path ends that branch. ' +
      'Matching the last letter means the word is there. Each new item copies the path, which costs O(L).',
    code: `def exist(board: list[list[str]], word: str) -> bool:
    rows, cols = len(board), len(board[0])
    for r in range(rows):
        for c in range(cols):
            stack = [(r, c, 0, [])]
            while stack:
                i, j, k, path = stack.pop()
                if (
                    not (0 <= i < rows and 0 <= j < cols)
                    or board[i][j] != word[k]
                    or (i, j) in path
                ):
                    continue
                if k == len(word) - 1:
                    return True
                next_path = path + [(i, j)]
                stack += [
                    (i + 1, j, k + 1, next_path),
                    (i - 1, j, k + 1, next_path),
                    (i, j + 1, k + 1, next_path),
                    (i, j - 1, k + 1, next_path),
                ]
    return False`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 0, 0, 0, 0, 10, 12, 13, 15, 16, 0, 0, 0, 0, 0, 20],
    vars: { next_path: 'next' },
    // The drawing reads a cell as one number: i * cols + j.
    convert: (v) => (v.path === undefined ? v : { ...v, path: (v.path as [number, number][]).map(([i, j]) => i * (v.cols as number) + j) }),
    watch: ['i', 'j', 'k', 'path'],
    iterationColumns: ['r', 'c'],
  },
  watch: ['i', 'j', 'k', 'path'],
  iterationColumns: ['r', 'c'],
  cases: cases(),
  visualize(ctx) {
    const cols = (ctx.vars.board as Value[][])[0].length;
    const path = (ctx.vars.path as number[] | undefined) ?? [];
    return draw(ctx, (r, c) => path.includes(r * cols + c), 9);
  },
};

// ════════════════════════════ Solution 2: Mark in place, then undo ════════════════════════════
const markInPlace: SolutionSource = {
  name: 'Mark in place, then undo',
  approach:
    'The same search, but used cells are marked on the board: board[i][j] = "#" can not match any letter. ' +
    'Before exploring a cell\'s neighbors, push a "leaving" item for the cell. It is popped after all of those neighbors are done, ' +
    'and puts the letter back, so other branches can use the cell. This is what recursion does when it returns. No path is copied.',
  complexity: { time: 'O(m · n · 4^L)', space: 'O(L) for the stack' },
  functionName: 'exist',
  code: `function exist(board, word) {
    const rows = board.length;
    const cols = board[0].length;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const stack = [[r, c, 0, false]];
            while (stack.length > 0) {
                const [i, j, k, leaving] = stack.pop();
                if (leaving) {
                    board[i][j] = word[k];
                    continue;
                }
                if (i < 0 || j < 0 || i >= rows || j >= cols || board[i][j] !== word[k]) {
                    continue;
                }
                if (k === word.length - 1) {
                    return true;
                }
                board[i][j] = '#';
                stack.push([i, j, k, true]);
                stack.push([i + 1, j, k + 1, false], [i - 1, j, k + 1, false], [i, j + 1, k + 1, false], [i, j - 1, k + 1, false]);
            }
        }
    }
    return false;
}`,
  python: {
    functionName: 'exist',
    code: `def exist(board: list[list[str]], word: str) -> bool:
    rows, cols = len(board), len(board[0])
    for r in range(rows):
        for c in range(cols):
            stack = [(r, c, 0, False)]
            while stack:
                i, j, k, leaving = stack.pop()
                if leaving:
                    board[i][j] = word[k]
                    continue
                if (
                    not (0 <= i < rows and 0 <= j < cols)
                    or board[i][j] != word[k]
                ):
                    continue
                if k == len(word) - 1:
                    return True
                board[i][j] = "#"
                stack.append((i, j, k, True))
                stack += [
                    (i + 1, j, k + 1, False),
                    (i - 1, j, k + 1, False),
                    (i, j + 1, k + 1, False),
                    (i, j - 1, k + 1, False),
                ]
    return False`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 13, 0, 0, 0, 14, 16, 17, 19, 20, 21, 0, 0, 0, 0, 0, 25],
    watch: ['i', 'j', 'k', 'leaving'],
    iterationColumns: ['r', 'c'],
  },
  watch: ['i', 'j', 'k', 'leaving'],
  iterationColumns: ['r', 'c'],
  cases: cases(),
  visualize(ctx) {
    const d = draw(ctx, (_r, _c, x) => x === '#', 13);
    if (ctx.line === 10) d.message = { text: `Leave (${ctx.vars.i}, ${ctx.vars.j}): put "${(ctx.vars.word as string)[ctx.vars.k as number]}" back`, tone: 'info' };
    return d;
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const wordSearch = defineProblem({
  id: 'word-search',
  title: 'Word Search',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/search-for-word',
  description:
    'You are given a 2D board of letters and a word. Return true if the word can be formed from letters in side-by-side cells ' +
    '(up, down, left, right). The same cell may not be used more than once in the word.',
  solutions: [copyPath, markInPlace],
});
