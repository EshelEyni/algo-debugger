import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { gridView, markCell, pointCell, visual } from './draw';
import { cellKey, cellList, keySet } from './grids';

/*
 * Pacific Atlantic Water Flow (NeetCode 150 · Graphs)
 * The Pacific touches the top and left edges; the Atlantic touches the bottom and right edges.
 * Water flows to a neighbor that is equal or lower. Find the cells whose water can reach both oceans.
 *
 * Two solutions:
 * - Flow down from each cell: search downhill from every cell and see which oceans it reaches (O((m·n)²))
 * - Climb up from each ocean: search uphill from each ocean's edge; answer = cells both searches reach (O(m·n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [[[4, 2, 7, 3, 4], [7, 4, 6, 4, 7], [6, 3, 5, 3, 6]]],
    expected: [[0, 2], [0, 4], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [2, 0]],
  },
  { name: 'Example 2', args: [[[1], [1]]], expected: [[0, 0], [1, 0]] },
];

/** The cells in `result` so far, as keys. */
const resultKeys = (v: Record<string, Value>) => keySet(v.result);

/** Python's seen holds (r, c) tuples. The drawing expects r * cols + c, like the JavaScript set. */
function seenAsNumbers(v: Record<string, Value>): Record<string, Value> {
  if (!(v.seen instanceof Set)) return v;
  const cols = (v.heights as Value[][])[0].length;
  return { ...v, seen: new Set([...(v.seen as Set<[number, number]>)].map(([r, c]) => r * cols + c)) };
}

// ════════════════════════════ Solution 1: Flow down from each cell ════════════════════════════
const flowDown: SolutionSource = {
  name: 'Flow down from each cell',
  approach:
    'For each cell, follow the water: a stack search that moves only to neighbors that are equal or lower. ' +
    'If the search reaches the top or left edge, the water reaches the Pacific; the bottom or right edge, the Atlantic. ' +
    'Stop early once both are reached. Each search can cover the whole grid, so this is O((m·n)²).',
  complexity: { time: 'O((m · n)²)', space: 'O(m · n) for each search' },
  functionName: 'pacificAtlantic',
  code: `function pacificAtlantic(heights) {
    const rows = heights.length;
    const cols = heights[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const result = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let pacific = false;
            let atlantic = false;
            const seen = new Set([r * cols + c]);
            const stack = [[r, c]];
            while (stack.length > 0 && !(pacific && atlantic)) {
                const [cr, cc] = stack.pop();
                if (cr === 0 || cc === 0) {
                    pacific = true;
                }
                if (cr === rows - 1 || cc === cols - 1) {
                    atlantic = true;
                }
                for (const [dr, dc] of dirs) {
                    const nr = cr + dr;
                    const nc = cc + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && !seen.has(nr * cols + nc) && heights[nr][nc] <= heights[cr][cc]) {
                        seen.add(nr * cols + nc);
                        stack.push([nr, nc]);
                    }
                }
            }
            if (pacific && atlantic) {
                result.push([r, c]);
            }
        }
    }
    return result;
}`,
  python: {
    functionName: 'pacific_atlantic',
    approach:
      'For each cell, follow the water: a stack search that moves only to neighbors that are equal or lower. ' +
      'If the search reaches the top or left edge, the water reaches the Pacific; the bottom or right edge, the Atlantic. ' +
      'Stop early once both are reached. Each search can cover the whole grid, so this is O((m·n)²). ' +
      'seen is a set of (r, c) tuples. A tuple can go into a set, but a list cannot, because a list can change.',
    code: `def pacific_atlantic(heights: list[list[int]]) -> list[list[int]]:
    rows, cols = len(heights), len(heights[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    result = []
    for r in range(rows):
        for c in range(cols):
            pacific = False
            atlantic = False
            seen = {(r, c)}
            stack = [(r, c)]
            while stack and not (pacific and atlantic):
                cr, cc = stack.pop()
                if cr == 0 or cc == 0:
                    pacific = True
                if cr == rows - 1 or cc == cols - 1:
                    atlantic = True
                for dr, dc in dirs:
                    nr, nc = cr + dr, cc + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and (nr, nc) not in seen
                            and heights[nr][nc] <= heights[cr][cc]):
                        seen.add((nr, nc))
                        stack.append((nr, nc))
            if pacific and atlantic:
                result.append([r, c])
    return result`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 20, 21, 23, 23, 23, 24, 25, 29, 30, 34],
    convert: seenAsNumbers,
    watch: ['pacific', 'atlantic', 'stack', 'result'],
    iterationColumns: ['r', 'result'],
  },
  watch: ['pacific', 'atlantic', 'stack', 'result'],
  iterationColumns: ['r', 'result'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const cols = (v.heights as Value[][])[0].length;
    const seen = v.seen as Set<number> | undefined;
    const pending = keySet(v.stack);
    const done = resultKeys(v);
    const g = gridView('heights-cells', v.heights as Value[][], {
      label: 'heights (green: water reaches both oceans)',
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
      state: (r, c) => {
        if (done.has(cellKey(r, c))) return 'match';
        if (pending.has(cellKey(r, c))) return 'compare';
        if (seen?.has(r * cols + c)) return 'done';
        return undefined;
      },
    });
    pointCell(g, 'cr,cc', v.cr as number | undefined, v.cc as number | undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === 23 && ctx.kind === 'test') markCell(g, v.nr as number, v.nc as number, ctx.cond ? 'compare' : 'mismatch');
    if (ctx.line === 29 && ctx.kind === 'test') {
      message = ctx.cond
        ? { text: `Water from (${v.r}, ${v.c}) reaches both oceans`, tone: 'success' }
        : { text: `Water from (${v.r}, ${v.c}) reaches ${v.pacific ? 'only the Pacific' : v.atlantic ? 'only the Atlantic' : 'no ocean'}`, tone: 'info' };
    }
    return visual(ctx, [g, cellList('stack-cells', v.stack, 'stack (top is the right end)')], message);
  },
};

// ════════════════════════════ Solution 2: Climb up from each ocean ════════════════════════════
const climbUp: SolutionSource = {
  name: 'Climb up from each ocean',
  approach:
    'Turn the question around: which cells can each ocean "climb" to? Start from the ocean\'s edge cells and search, ' +
    'moving only to neighbors that are equal or higher (water could flow back down that path). ' +
    'pac marks what the Pacific reaches, atl what the Atlantic reaches. The answer is the cells marked in both.',
  complexity: { time: 'O(m · n)', space: 'O(m · n)' },
  functionName: 'pacificAtlantic',
  code: `function pacificAtlantic(heights) {
    const rows = heights.length;
    const cols = heights[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const pac = heights.map((row) => row.map(() => false));
    const atl = heights.map((row) => row.map(() => false));
    for (const [ocean, reach] of [['pacific', pac], ['atlantic', atl]]) {
        const stack = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const border = ocean === 'pacific' ? r === 0 || c === 0 : r === rows - 1 || c === cols - 1;
                if (border) {
                    reach[r][c] = true;
                    stack.push([r, c]);
                }
            }
        }
        while (stack.length > 0) {
            const [cr, cc] = stack.pop();
            for (const [dr, dc] of dirs) {
                const nr = cr + dr;
                const nc = cc + dc;
                if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && !reach[nr][nc] && heights[nr][nc] >= heights[cr][cc]) {
                    reach[nr][nc] = true;
                    stack.push([nr, nc]);
                }
            }
        }
    }
    const result = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (pac[r][c] && atl[r][c]) {
                result.push([r, c]);
            }
        }
    }
    return result;
}`,
  python: {
    functionName: 'pacific_atlantic',
    code: `def pacific_atlantic(heights: list[list[int]]) -> list[list[int]]:
    rows, cols = len(heights), len(heights[0])
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    pac = [[False] * cols for _ in range(rows)]
    atl = [[False] * cols for _ in range(rows)]
    for ocean, reach in [("pacific", pac), ("atlantic", atl)]:
        stack = []
        for r in range(rows):
            for c in range(cols):
                if ocean == "pacific":
                    border = r == 0 or c == 0
                else:
                    border = r == rows - 1 or c == cols - 1
                if border:
                    reach[r][c] = True
                    stack.append((r, c))
        while stack:
            cr, cc = stack.pop()
            for dr, dc in dirs:
                nr, nc = cr + dr, cc + dc
                if (0 <= nr < rows and 0 <= nc < cols
                        and not reach[nr][nc]
                        and heights[nr][nc] >= heights[cr][cc]):
                    reach[nr][nc] = True
                    stack.append((nr, nc))
    result = []
    for r in range(rows):
        for c in range(cols):
            if pac[r][c] and atl[r][c]:
                result.append([r, c])
    return result`,
    lines: [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 11, 11, 11, 12, 13, 14, 18, 19, 20, 21, 23, 23, 23, 24, 25, 30, 31, 32, 33, 34, 38],
    watch: ['ocean', 'stack', 'result'],
    iterationColumns: ['ocean', 'r'],
  },
  watch: ['ocean', 'stack', 'result'],
  iterationColumns: ['ocean', 'r'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const heights = v.heights as Value[][];
    const pac = v.pac as boolean[][] | undefined;
    const atl = v.atl as boolean[][] | undefined;
    const pending = keySet(v.stack);
    const done = resultKeys(v);
    const scanning = v.cr === undefined;
    const grids = (['pacific', 'atlantic'] as const).map((ocean) => {
      const reach = ocean === 'pacific' ? pac : atl;
      const active = v.ocean === ocean;
      const g = gridView(`${ocean}-cells`, heights, {
        label: ocean === 'pacific' ? 'heights: reached from the Pacific (top, left)' : 'heights: reached from the Atlantic (bottom, right)',
        at: active || ctx.line >= 30 ? (scanning ? { r: v.r as number | undefined, c: v.c as number | undefined } : { r: v.cr as number, c: v.cc as number }) : undefined,
        atName: scanning ? 'r,c' : 'cr,cc',
        state: (r, c) => {
          if (done.has(cellKey(r, c))) return 'match';
          if (active && pending.has(cellKey(r, c))) return 'compare';
          if (reach?.[r]?.[c]) return 'active';
          return 'dim';
        },
      });
      if (active && ctx.line === 22) pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
      if (active && ctx.line === 23 && ctx.kind === 'test') {
        markCell(g, v.nr as number, v.nc as number, ctx.cond ? 'compare' : 'mismatch');
        pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
      }
      return g;
    });
    let message: Visual['message'];
    if (ctx.line === 18 && ctx.kind === 'loop' && ctx.loop?.index === 0) message = { text: `Climb up from the ${v.ocean} edge`, tone: 'info' };
    if (ctx.line === 33 && ctx.kind === 'test' && ctx.cond) message = { text: `(${v.r}, ${v.c}) is reached from both oceans`, tone: 'success' };
    return visual(ctx, [...grids, cellList('stack-cells', v.stack, 'stack (top is the right end)')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const pacificAtlanticWaterFlow = defineProblem({
  id: 'pacific-atlantic-water-flow',
  title: 'Pacific Atlantic Water Flow',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/pacific-atlantic-water-flow',
  description:
    'You are given a matrix heights. The Pacific Ocean touches the top and left edges, and the Atlantic Ocean the bottom and right edges. ' +
    'Water flows up, down, left or right to a cell with an equal or lower height, and from an edge cell into the ocean it touches. ' +
    'Return the [r, c] cells from which water can flow to both oceans, in any order.',
  solutions: [flowDown, climbUp],
});
