import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { cellList, exploreGrid } from './grids';

/*
 * Max Area of Island (NeetCode 150 · Graphs)
 * Like Number of Islands, but count the cells of each island and keep the biggest count.
 * The searches use an explicit queue or stack, because the app steps only the main function.
 *
 * Two solutions:
 * - BFS with a seen grid:  a queue explores each island; a separate grid remembers visited cells
 * - DFS, sink the land:    a stack explores each island; visited land is set to 0 in the grid itself
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[0, 1, 1, 0, 1], [1, 0, 1, 0, 1], [0, 1, 1, 0, 1], [0, 1, 0, 0, 1]]], expected: 6 },
  { name: 'Two islands', args: [[[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1]]], expected: 3 },
  { name: 'No land', args: [[[0, 0], [0, 0]]], expected: 0 },
];

function message(ctx: StepContext, bestLine: number): Visual['message'] {
  if (ctx.line === bestLine) {
    const area = ctx.vars.area as number;
    const best = ctx.vars.best as number;
    return area > best
      ? { text: `This island has ${area} cells: the biggest so far`, tone: 'success' }
      : { text: `This island has ${area} cells; the best is still ${best}`, tone: 'info' };
  }
  return undefined;
}

// ════════════════════════════ Solution 1: BFS with a seen grid ════════════════════════════
const bfs: SolutionSource = {
  name: 'BFS with a seen grid',
  approach:
    'Scan every cell. Land that is not seen yet starts a new island. Explore it with a queue: ' +
    'take a cell from the front, count it in area, and add each neighbor that is land and not seen. ' +
    'When the queue is empty, area is the size of the island. Keep the biggest area.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for seen and the queue' },
  functionName: 'maxAreaOfIsland',
  code: `function maxAreaOfIsland(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const seen = grid.map((row) => row.map(() => false));
    let best = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === 0 || seen[r][c]) {
                continue;
            }
            seen[r][c] = true;
            const queue = [[r, c]];
            let area = 0;
            while (queue.length > 0) {
                const [cr, cc] = queue.shift();
                area++;
                for (const [dr, dc] of dirs) {
                    const nr = cr + dr;
                    const nc = cc + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 1 && !seen[nr][nc]) {
                        seen[nr][nc] = true;
                        queue.push([nr, nc]);
                    }
                }
            }
            best = Math.max(best, area);
        }
    }
    return best;
}`,
  python: {
    functionName: 'max_area_of_island',
    approach:
      'Scan every cell. Land that is not seen yet starts a new island. Explore it with a queue: ' +
      'take a cell from the front, count it in area, and add each neighbor that is land and not seen. ' +
      'When the queue is empty, area is the size of the island. Keep the biggest area. ' +
      'The queue is a deque, because popleft() is O(1). On a list, pop(0) is O(n).',
    code: `from collections import deque


def max_area_of_island(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    seen = [[False] * cols for _ in range(rows)]
    best = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 0 or seen[r][c]:
                continue
            seen[r][c] = True
            queue = deque([(r, c)])
            area = 0
            while queue:
                cr, cc = queue.popleft()
                area += 1
                for dr, dc in dirs:
                    nr, nc = cr + dr, cc + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and grid[nr][nc] == 1 and not seen[nr][nc]):
                        seen[nr][nc] = True
                        queue.append((nr, nc))
            best = max(best, area)
    return best`,
    lines: [0, 0, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 21, 21, 22, 23, 27, 30],
    watch: ['area', 'best', 'queue'],
    iterationColumns: ['r', 'best'],
  },
  watch: ['area', 'best', 'queue'],
  iterationColumns: ['r', 'best'],
  cases: CASES,
  visualize(ctx) {
    const seen = ctx.vars.seen as boolean[][] | undefined;
    const g = exploreGrid(ctx, { gridVar: 'grid', isWater: (x) => x === 0, pendingVar: 'queue', checkLine: 21, visited: (r, c) => !!seen?.[r]?.[c] });
    return visual(ctx, [g, cellList('queue-cells', ctx.vars.queue, 'queue (front is the left end)')], message(ctx, 27));
  },
};

// ════════════════════════════ Solution 2: DFS, sink the land ════════════════════════════
const dfs: SolutionSource = {
  name: 'DFS, sink the land',
  approach:
    'Scan every cell. Each 1 starts a new island. Set it to 0 ("sink" it) and explore with a stack: ' +
    'pop a cell, count it, and sink and push each neighbor that is still 1. A sunk cell is never counted twice. ' +
    'This changes the grid but needs no seen grid.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for the stack in the worst case' },
  functionName: 'maxAreaOfIsland',
  code: `function maxAreaOfIsland(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let best = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === 0) {
                continue;
            }
            grid[r][c] = 0;
            const stack = [[r, c]];
            let area = 0;
            while (stack.length > 0) {
                const [cr, cc] = stack.pop();
                area++;
                for (const [dr, dc] of dirs) {
                    const nr = cr + dr;
                    const nc = cc + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 1) {
                        grid[nr][nc] = 0;
                        stack.push([nr, nc]);
                    }
                }
            }
            best = Math.max(best, area);
        }
    }
    return best;
}`,
  python: {
    functionName: 'max_area_of_island',
    code: `def max_area_of_island(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    best = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 0:
                continue
            grid[r][c] = 0
            stack = [(r, c)]
            area = 0
            while stack:
                cr, cc = stack.pop()
                area += 1
                for dr, dc in dirs:
                    nr, nc = cr + dr, cc + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and grid[nr][nc] == 1):
                        grid[nr][nc] = 0
                        stack.append((nr, nc))
            best = max(best, area)
    return best`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 20, 20, 21, 22, 26, 29],
    watch: ['area', 'best', 'stack'],
    iterationColumns: ['r', 'best'],
  },
  watch: ['area', 'best', 'stack'],
  iterationColumns: ['r', 'best'],
  cases: CASES,
  visualize(ctx) {
    const grid = ctx.vars.grid as Value[][];
    const input = ctx.input.grid as Value[][];
    const g = exploreGrid(ctx, {
      gridVar: 'grid',
      isWater: (x) => x === 0,
      pendingVar: 'stack',
      checkLine: 20,
      visited: (r, c) => input[r][c] === 1 && grid[r][c] === 0,
    });
    return visual(ctx, [g, cellList('stack-cells', ctx.vars.stack, 'stack (top is the right end)')], message(ctx, 26));
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const maxAreaOfIsland = defineProblem({
  id: 'max-area-of-island',
  title: 'Max Area of Island',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/max-area-of-island',
  description:
    'You are given a grid where 0 is water and 1 is land. An island is land connected horizontally or vertically. ' +
    'The area of an island is the number of cells in it. Return the maximum area of an island, or 0 if there is no island.',
  solutions: [bfs, dfs],
});
