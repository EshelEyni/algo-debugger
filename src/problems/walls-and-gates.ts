import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { gridView, markCell, pointCell, visual } from './draw';
import { cellKey, cellList, keySet } from './grids';

/*
 * Walls and Gates (NeetCode 150 · Graphs), called "Islands and Treasure" on NeetCode.
 * -1 is water, 0 is treasure, and 2147483647 (INF, drawn as ∞) is land. Fill each land cell with its
 * distance to the nearest treasure. The grid is changed in place, so `output: 'grid'` checks it after the call.
 *
 * Two solutions:
 * - BFS from each land cell: search outward from every land cell until it meets a treasure (O((m·n)²))
 * - BFS from all treasures:  start one search from every treasure at once; the first visit is the shortest (O(m·n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const INF = 2147483647;

const CASES = [
  {
    name: 'Example 1',
    args: [[[INF, -1, 0, INF], [INF, INF, INF, -1], [INF, -1, INF, -1], [0, -1, INF, INF]]],
    expected: [[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]],
  },
  { name: 'Example 2', args: [[[0, -1], [INF, INF]]], expected: [[0, -1], [1, 2]] },
  { name: 'Unreachable land', args: [[[0, -1, INF], [INF, -1, INF]]], expected: [[0, -1, INF], [1, -1, INF]] },
];

const show = (v: Value) => (v === INF ? '∞' : v);

/** Water dim, treasure green, cells waiting in a queue yellow. */
function baseState(input: Value[][], pending: Set<string>) {
  return (r: number, c: number) => {
    if (input[r][c] === -1) return 'dim' as const;
    if (input[r][c] === 0) return 'match' as const;
    if (pending.has(cellKey(r, c))) return 'compare' as const;
    return undefined;
  };
}

// ════════════════════════════ Solution 1: BFS from each land cell ════════════════════════════
const fromEachLand: SolutionSource = {
  name: 'BFS from each land cell',
  approach:
    'For every land cell, search outward one ring at a time: first the cell itself (distance 0), then its neighbors (distance 1), and so on. ' +
    'The first ring that holds a treasure gives the distance. Each search can cover the whole grid, so this is O((m·n)²).',
  complexity: { time: 'O((m · n)²)', space: 'O(m · n) for each search' },
  functionName: 'islandsAndTreasure',
  output: 'grid',
  code: `function islandsAndTreasure(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const INF = 2147483647;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] !== INF) {
                continue;
            }
            const seen = new Set([r * cols + c]);
            let queue = [[r, c]];
            let dist = 0;
            let found = false;
            while (queue.length > 0 && !found) {
                const next = [];
                for (const [cr, cc] of queue) {
                    if (grid[cr][cc] === 0) {
                        grid[r][c] = dist;
                        found = true;
                        break;
                    }
                    for (const [dr, dc] of dirs) {
                        const nr = cr + dr;
                        const nc = cc + dc;
                        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] !== -1 && !seen.has(nr * cols + nc)) {
                            seen.add(nr * cols + nc);
                            next.push([nr, nc]);
                        }
                    }
                }
                queue = next;
                dist++;
            }
        }
    }
}`,
  python: {
    functionName: 'islands_and_treasure',
    code: `INF = 2**31 - 1


def islands_and_treasure(grid: list[list[int]]) -> None:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != INF:
                continue
            seen = {(r, c)}
            queue = [(r, c)]
            dist = 0
            found = False
            while queue and not found:
                next_queue = []
                for cr, cc in queue:
                    if grid[cr][cc] == 0:
                        grid[r][c] = dist
                        found = True
                        break
                    for dr, dc in dirs:
                        nr, nc = cr + dr, cc + dc
                        if (0 <= nr < rows and 0 <= nc < cols
                                and grid[nr][nc] != -1
                                and (nr, nc) not in seen):
                            seen.add((nr, nc))
                            next_queue.append((nr, nc))
                queue = next_queue
                dist += 1`,
    lines: [0, 0, 0, 1, 2, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 26, 26, 26, 27, 28, 32, 33],
    vars: { next_queue: 'next' },
    watch: ['dist', 'queue', 'next_queue'],
    iterationColumns: ['r', 'grid[r]'],
  },
  watch: ['dist', 'queue', 'next'],
  iterationColumns: ['r', 'grid[r]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const input = ctx.input.grid as Value[][];
    const pending = new Set([...keySet(v.queue), ...keySet(v.next)]);
    const g = gridView('grid-cells', v.grid as Value[][], {
      label: 'grid',
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
      show,
      state: baseState(input, pending),
    });
    pointCell(g, 'cr,cc', v.cr as number | undefined, v.cc as number | undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === 26 && ctx.kind === 'test') markCell(g, v.nr as number, v.nc as number, ctx.cond ? 'compare' : 'mismatch');
    if (ctx.line === 19) message = { text: `Treasure found at distance ${v.dist}`, tone: 'success' };
    if (ctx.line === 15 && ctx.kind === 'loop' && ctx.cond) message = { text: `Ring at distance ${v.dist}`, tone: 'info' };
    return visual(ctx, [g, cellList('queue-cells', v.queue, `queue (cells at distance ${v.dist ?? 0})`), cellList('next-cells', v.next, 'next (the ring after)')], message);
  },
};

// ════════════════════════════ Solution 2: BFS from all treasures ════════════════════════════
const fromTreasures: SolutionSource = {
  name: 'BFS from all treasures',
  approach:
    'Put every treasure in one queue, then run a single BFS. Cells leave the queue in order of distance, ' +
    'so the first time the search reaches a land cell (still INF), it comes from the nearest treasure: ' +
    'its distance is the distance of the cell it came from, plus 1. Every cell is visited once.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for the queue' },
  functionName: 'islandsAndTreasure',
  output: 'grid',
  code: `function islandsAndTreasure(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const INF = 2147483647;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const queue = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === 0) {
                queue.push([r, c]);
            }
        }
    }
    while (queue.length > 0) {
        const [cr, cc] = queue.shift();
        for (const [dr, dc] of dirs) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === INF) {
                grid[nr][nc] = grid[cr][cc] + 1;
                queue.push([nr, nc]);
            }
        }
    }
}`,
  python: {
    functionName: 'islands_and_treasure',
    approach:
      'Put every treasure in one queue, then run a single BFS. Cells leave the queue in order of distance, ' +
      'so the first time the search reaches a land cell (still INF), it comes from the nearest treasure: ' +
      'its distance is the distance of the cell it came from, plus 1. Every cell is visited once. ' +
      'The queue is a deque, because popleft() is O(1). On a list, pop(0) is O(n).',
    code: `from collections import deque

INF = 2**31 - 1


def islands_and_treasure(grid: list[list[int]]) -> None:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    queue = deque()
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 0:
                queue.append((r, c))
    while queue:
        cr, cc = queue.popleft()
        for dr, dc in dirs:
            nr, nc = cr + dr, cc + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and grid[nr][nc] == INF):
                grid[nr][nc] = grid[cr][cc] + 1
                queue.append((nr, nc))`,
    lines: [0, 0, 0, 0, 0, 1, 2, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 19, 19, 20, 21],
    watch: ['queue', 'grid[cr][cc]'],
    iterationColumns: ['r', 'len(queue)'],
  },
  watch: ['queue', 'grid[cr]?.[cc]'],
  iterationColumns: ['r', 'queue.length'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const input = ctx.input.grid as Value[][];
    const scanning = v.cr === undefined;
    const g = gridView('grid-cells', v.grid as Value[][], {
      label: 'grid',
      at: scanning ? { r: v.r as number | undefined, c: v.c as number | undefined } : { r: v.cr as number, c: v.cc as number },
      atName: scanning ? 'r,c' : 'cr,cc',
      show,
      state: baseState(input, keySet(v.queue)),
    });
    let message: Visual['message'];
    if (ctx.line === 18) pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
    if (ctx.line === 19 && ctx.kind === 'test') {
      markCell(g, v.nr as number, v.nc as number, ctx.cond ? 'compare' : 'mismatch');
      pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
    }
    if (ctx.line === 20) {
      const grid = v.grid as number[][];
      message = { text: `First visit to (${v.nr}, ${v.nc}): distance ${grid[v.cr as number][v.cc as number]} + 1`, tone: 'info' };
    }
    return visual(ctx, [g, cellList('queue-cells', v.queue, 'queue (front is the left end)')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const wallsAndGates = defineProblem({
  id: 'walls-and-gates',
  title: 'Walls and Gates',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/islands-and-treasure',
  description:
    'You are given an m × n grid. -1 is water (you cannot cross it), 0 is a treasure chest, and 2147483647 (INF) is land. ' +
    'Fill each land cell with the distance to its nearest treasure chest, moving up, down, left or right. ' +
    'Land that cannot reach a treasure keeps the value INF. Change the grid in place.',
  solutions: [fromEachLand, fromTreasures],
});
