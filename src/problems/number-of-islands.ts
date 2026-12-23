import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { visual } from './draw';
import { cellList, exploreGrid } from './grids';

/*
 * Number of Islands (NeetCode 150 · Graphs)
 * Each land cell is a node, and it links to the land cells above, below, left and right.
 * An island is one connected group. The app steps only the main function, so the searches use an
 * explicit stack or queue instead of recursion.
 *
 * Two solutions:
 * - DFS with a seen grid:  a stack explores each island; a separate grid remembers visited cells
 * - BFS, sink the land:    a queue explores each island; visited land is set to '0' in the grid itself
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [[['0', '1', '1', '1', '0'], ['0', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]],
    expected: 1,
  },
  {
    name: 'Example 2',
    args: [[['1', '1', '0', '0', '1'], ['1', '1', '0', '0', '1'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]],
    expected: 4,
  },
];

const drawGrid = (ctx: StepContext, opts: { pendingVar: string; checkLine: number; visited: (r: number, c: number) => boolean }) =>
  exploreGrid(ctx, { gridVar: 'grid', isWater: (x) => x === '0', ...opts });

function message(ctx: StepContext, newIslandLine: number): Visual['message'] {
  if (ctx.line === newIslandLine) return { text: `Unvisited land at (${ctx.vars.r}, ${ctx.vars.c}): island ${(ctx.vars.islands as number) + 1}`, tone: 'success' };
  return undefined;
}

// ════════════════════════════ Solution 1: DFS with a seen grid ════════════════════════════
const dfs: SolutionSource = {
  name: 'DFS with a seen grid',
  approach:
    'Scan every cell. A land cell that is not seen yet starts a new island: count it, then explore the whole island ' +
    'with a stack. Pop a cell, and push each neighbor that is land and not seen. Mark a cell seen when you push it, ' +
    'so no cell enters the stack twice. When the stack is empty, the island is done.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for seen and the stack' },
  functionName: 'numIslands',
  code: `function numIslands(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const seen = grid.map((row) => row.map(() => false));
    let islands = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === '0' || seen[r][c]) {
                continue;
            }
            islands++;
            seen[r][c] = true;
            const stack = [[r, c]];
            while (stack.length > 0) {
                const [cr, cc] = stack.pop();
                for (const [dr, dc] of dirs) {
                    const nr = cr + dr;
                    const nc = cc + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === '1' && !seen[nr][nc]) {
                        seen[nr][nc] = true;
                        stack.push([nr, nc]);
                    }
                }
            }
        }
    }
    return islands;
}`,
  python: {
    functionName: 'num_islands',
    code: `def num_islands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    seen = [[False] * cols for _ in range(rows)]
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "0" or seen[r][c]:
                continue
            islands += 1
            seen[r][c] = True
            stack = [(r, c)]
            while stack:
                cr, cc = stack.pop()
                for dr, dc in dirs:
                    nr, nc = cr + dr, cc + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and grid[nr][nc] == "1" and not seen[nr][nc]):
                        seen[nr][nc] = True
                        stack.append((nr, nc))
    return islands`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 20, 20, 21, 22, 28],
    watch: ['islands', 'stack', '(cr, cc)'],
    iterationColumns: ['r', 'islands'],
  },
  watch: ['islands', 'stack', '[cr, cc]'],
  iterationColumns: ['r', 'islands'],
  cases: CASES,
  visualize(ctx) {
    const seen = ctx.vars.seen as boolean[][] | undefined;
    const g = drawGrid(ctx, { pendingVar: 'stack', checkLine: 20, visited: (r, c) => !!seen?.[r]?.[c] });
    return visual(ctx, [g, cellList('stack-cells', ctx.vars.stack, 'stack (top is the right end)')], message(ctx, 12));
  },
};

// ════════════════════════════ Solution 2: BFS, sink the land ════════════════════════════
const bfs: SolutionSource = {
  name: 'BFS, sink the land',
  approach:
    'Scan every cell. Each "1" starts a new island: count it, then explore the island with a queue, ' +
    'turning every land cell you reach into "0" ("sinking" it). A sunk cell looks like water, so it is never counted again. ' +
    'This changes the grid but needs no seen grid.',
  complexity: { time: 'O(m · n)', space: 'O(m · n) for the queue in the worst case' },
  functionName: 'numIslands',
  code: `function numIslands(grid) {
    const rows = grid.length;
    const cols = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let islands = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (grid[r][c] === '0') {
                continue;
            }
            islands++;
            grid[r][c] = '0';
            const queue = [[r, c]];
            while (queue.length > 0) {
                const [cr, cc] = queue.shift();
                for (const [dr, dc] of dirs) {
                    const nr = cr + dr;
                    const nc = cc + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === '1') {
                        grid[nr][nc] = '0';
                        queue.push([nr, nc]);
                    }
                }
            }
        }
    }
    return islands;
}`,
  python: {
    functionName: 'num_islands',
    approach:
      'Scan every cell. Each "1" starts a new island: count it, then explore the island with a queue, ' +
      'turning every land cell you reach into "0" ("sinking" it). A sunk cell looks like water, so it is never counted again. ' +
      'This changes the grid but needs no seen grid. ' +
      'The queue is a deque, because popleft() is O(1). On a list, pop(0) is O(n).',
    code: `from collections import deque


def num_islands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "0":
                continue
            islands += 1
            grid[r][c] = "0"
            queue = deque([(r, c)])
            while queue:
                cr, cc = queue.popleft()
                for dr, dc in dirs:
                    nr, nc = cr + dr, cc + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and grid[nr][nc] == "1"):
                        grid[nr][nc] = "0"
                        queue.append((nr, nc))
    return islands`,
    lines: [0, 0, 0, 1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 19, 20, 21, 27],
    watch: ['islands', 'queue', '(cr, cc)'],
    iterationColumns: ['r', 'islands'],
  },
  watch: ['islands', 'queue', '[cr, cc]'],
  iterationColumns: ['r', 'islands'],
  cases: CASES,
  visualize(ctx) {
    const grid = ctx.vars.grid as Value[][];
    const input = ctx.input.grid as Value[][];
    // Sunk land: it was "1" and is "0" now.
    const g = drawGrid(ctx, { pendingVar: 'queue', checkLine: 19, visited: (r, c) => input[r][c] === '1' && grid[r][c] === '0' });
    return visual(ctx, [g, cellList('queue-cells', ctx.vars.queue, 'queue (front is the left end)')], message(ctx, 11));
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const numberOfIslands = defineProblem({
  id: 'number-of-islands',
  title: 'Number of Islands',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/count-number-of-islands',
  description:
    'Given a 2D grid grid where "1" is land and "0" is water, count and return the number of islands. ' +
    'An island is land connected horizontally or vertically, surrounded by water. Assume all four edges of the grid are water.',
  solutions: [dfs, bfs],
});
