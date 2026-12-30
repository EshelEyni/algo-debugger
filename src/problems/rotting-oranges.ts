import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { gridView, markCell, pointCell, visual } from './draw';
import { cellKey, cellList, keySet } from './grids';

/*
 * Rotting Oranges (NeetCode 150 · Graphs), called "Rotting Fruit" on NeetCode.
 * 0 is empty, 1 is fresh (drawn green) and 2 is rotten (drawn red). Each minute, fresh fruit next to rotten fruit rots.
 *
 * Two solutions:
 * - Simulate each minute:   scan the whole grid every minute for fresh fruit next to rotten fruit (O((m·n)²))
 * - BFS from all rotten:    a queue holds the fruit that rotted last minute; only their neighbors can rot next (O(m·n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 1, 0], [0, 1, 1], [0, 1, 2]]], expected: 4 },
  { name: 'Example 2', args: [[[1, 0, 1], [0, 2, 0], [1, 0, 1]]], expected: -1 },
  { name: 'Nothing fresh', args: [[[0, 2]]], expected: 0 },
];

/** Empty dim, fresh green, rotten red, and cells about to rot yellow. */
const fruitState = (pending: Set<string>) => (r: number, c: number, v: Value) => {
  if (pending.has(cellKey(r, c))) return 'compare' as const;
  if (v === 0) return 'dim' as const;
  if (v === 1) return 'match' as const;
  return 'mismatch' as const;
};

// ════════════════════════════ Solution 1: Simulate each minute ════════════════════════════
const simulate: SolutionSource = {
  name: 'Simulate each minute',
  approach:
    'Each minute, scan every cell. A fresh fruit with a rotten neighbor goes into toRot. ' +
    'Rot them all only after the scan, so fruit that rots this minute does not spread in the same minute. ' +
    'Stop when nothing new rots. If fresh fruit is left, the answer is -1.',
  complexity: { time: 'O((m · n)²)', space: 'O(m · n) for toRot' },
  functionName: 'orangesRotting',
  code: `function orangesRotting(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let minutes = 0;
    while (true) {
        const toRot = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] !== 1) {
                    continue;
                }
                for (const [dr, dc] of dirs) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 2) {
                        toRot.push([r, c]);
                        break;
                    }
                }
            }
        }
        if (toRot.length === 0) {
            break;
        }
        for (const [r, c] of toRot) {
            grid[r][c] = 2;
        }
        minutes++;
    }
    for (const row of grid) {
        if (row.includes(1)) {
            return -1;
        }
    }
    return minutes;
}`,
  python: {
    functionName: 'oranges_rotting',
    approach:
      'Each minute, scan every cell. A fresh fruit with a rotten neighbor goes into to_rot. ' +
      'Rot them all only after the scan, so fruit that rots this minute does not spread in the same minute. ' +
      'Stop when nothing new rots. If fresh fruit is left, the answer is -1.',
    complexity: { time: 'O((m · n)²)', space: 'O(m · n) for to_rot' },
    code: `def oranges_rotting(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    minutes = 0
    while True:
        to_rot = []
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] != 1:
                    continue
                for dr, dc in dirs:
                    nr, nc = r + dr, c + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and grid[nr][nc] == 2):
                        to_rot.append((r, c))
                        break
        if not to_rot:
            break
        for r, c in to_rot:
            grid[r][c] = 2
        minutes += 1
    for row in grid:
        if 1 in row:
            return -1
    return minutes`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 16, 16, 17, 18, 23, 24, 26, 27, 29, 31, 32, 33, 36],
    vars: { to_rot: 'toRot' },
    watch: ['minutes', 'to_rot'],
    iterationColumns: ['minutes', 'to_rot'],
  },
  watch: ['minutes', 'toRot'],
  iterationColumns: ['minutes', 'toRot'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const g = gridView('grid-cells', v.grid as Value[][], {
      label: 'grid',
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
      state: fruitState(keySet(v.toRot)),
    });
    let message: Visual['message'];
    if (ctx.line === 15) pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
    if (ctx.line === 16 && ctx.kind === 'test') {
      pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
      if (ctx.cond) message = { text: `(${v.r}, ${v.c}) is next to rotten fruit: it rots this minute`, tone: 'warning' };
    }
    if (ctx.line === 23 && ctx.kind === 'test') {
      message = ctx.cond ? { text: 'Nothing new rots: stop', tone: 'info' } : { text: `Minute ${(v.minutes as number) + 1}: ${(v.toRot as Value[]).length} fruit rot`, tone: 'warning' };
    }
    return visual(ctx, [g, cellList('to-rot-cells', v.toRot, 'toRot (rots at the end of this minute)')], message);
  },
};

// ════════════════════════════ Solution 2: BFS from all rotten ════════════════════════════
const bfs: SolutionSource = {
  name: 'BFS from all rotten',
  approach:
    'Count the fresh fruit, and put every rotten fruit in a queue. Each round of the loop is one minute: ' +
    'every fruit in the queue rots its fresh neighbors, and those go into next. ' +
    'Stop when no fresh fruit is left, or nothing rotted. Each cell is handled once.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for the queue' },
  functionName: 'orangesRotting',
  code: `function orangesRotting(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let queue = [];
    let fresh = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === 2) {
                queue.push([r, c]);
            } else if (grid[r][c] === 1) {
                fresh++;
            }
        }
    }
    let minutes = 0;
    while (queue.length > 0 && fresh > 0) {
        const next = [];
        for (const [cr, cc] of queue) {
            for (const [dr, dc] of dirs) {
                const nr = cr + dr;
                const nc = cc + dc;
                if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 1) {
                    grid[nr][nc] = 2;
                    fresh--;
                    next.push([nr, nc]);
                }
            }
        }
        queue = next;
        minutes++;
    }
    return fresh === 0 ? minutes : -1;
}`,
  python: {
    functionName: 'oranges_rotting',
    approach:
      'Count the fresh fruit, and put every rotten fruit in a queue. Each round of the loop is one minute: ' +
      'every fruit in the queue rots its fresh neighbors, and those go into next_queue. ' +
      'Stop when no fresh fruit is left, or nothing rotted. Each cell is handled once. ' +
      'Each minute gets a new list, and nothing leaves the front of a list. So plain lists are enough, and there is no need for a deque.',
    code: `def oranges_rotting(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    queue = []
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                queue.append((r, c))
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while queue and fresh > 0:
        next_queue = []
        for cr, cc in queue:
            for dr, dc in dirs:
                nr, nc = cr + dr, cc + dc
                if (0 <= nr < rows and 0 <= nc < cols
                        and grid[nr][nc] == 1):
                    grid[nr][nc] = 2
                    fresh -= 1
                    next_queue.append((nr, nc))
        queue = next_queue
        minutes += 1
    return minutes if fresh == 0 else -1`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 17, 18, 19, 20, 21, 23, 23, 24, 25, 26, 30, 31, 33],
    vars: { next_queue: 'next' },
    watch: ['fresh', 'minutes', 'queue', 'next_queue'],
    iterationColumns: ['fresh', 'queue'],
  },
  watch: ['fresh', 'minutes', 'queue', 'next'],
  iterationColumns: ['fresh', 'queue'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const scanning = v.cr === undefined;
    const g = gridView('grid-cells', v.grid as Value[][], {
      label: 'grid',
      at: scanning ? { r: v.r as number | undefined, c: v.c as number | undefined } : { r: v.cr as number, c: v.cc as number },
      atName: scanning ? 'r,c' : 'cr,cc',
      state: fruitState(new Set()),
    });
    let message: Visual['message'];
    if (ctx.line === 22) pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
    if (ctx.line === 23 && ctx.kind === 'test') {
      pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
      if (ctx.cond) markCell(g, v.nr as number, v.nc as number, 'compare');
    }
    if (ctx.line === 17 && ctx.kind === 'loop') {
      message = ctx.cond
        ? { text: `Minute ${(v.minutes as number) + 1}: the fruit in the queue spread`, tone: 'warning' }
        : { text: v.fresh === 0 ? 'No fresh fruit left' : `${v.fresh} fresh fruit can never rot`, tone: v.fresh === 0 ? 'success' : 'danger' };
    }
    return visual(ctx, [g, cellList('queue-cells', v.queue, 'queue (rotted last minute)'), cellList('next-cells', v.next, 'next (rots this minute)')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const rottingOranges = defineProblem({
  id: 'rotting-oranges',
  title: 'Rotting Oranges',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/rotting-fruit',
  description:
    'You are given a grid where 0 is an empty cell, 1 is fresh fruit and 2 is rotten fruit. Every minute, fresh fruit next to rotten fruit ' +
    '(up, down, left or right) becomes rotten. Return the minimum number of minutes until no fresh fruit is left, or -1 if that is impossible.',
  solutions: [simulate, bfs],
});
