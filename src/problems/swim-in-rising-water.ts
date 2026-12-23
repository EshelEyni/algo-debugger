import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, gridView, markCell, pointCell, visual } from './draw';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Swim in Rising Water (NeetCode 150 · Advanced Graphs)
 * At time t you can swim through any cell with height ≤ t. Find the earliest t at which a path joins the top-left
 * and bottom-right cells. That is the path whose highest cell is as low as possible.
 *
 * Two solutions:
 * - Binary search on t: for a guess t, a BFS over cells ≤ t says whether the corner is reachable (O(n² log n²))
 * - Dijkstra:           grow the reachable area always through the lowest next cell, with a min-heap (O(n² log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[0, 1], [2, 3]]], expected: 3 },
  {
    name: 'Example 2',
    args: [
      [
        [0, 1, 2, 10],
        [9, 14, 4, 13],
        [12, 3, 8, 15],
        [11, 5, 7, 6],
      ],
    ],
    expected: 8,
  },
];

/** Python keeps (r, c) tuples in seen. The drawing reads each cell as one number, r * n + c. */
const cellNumbers = (v: Record<string, Value>) => new Set([...(v.seen as Set<number[]>)].map(([r, c]) => r * (v.n as number) + c));

// ════════════════════════════ Solution 1: Binary search on t ════════════════════════════
const binarySearch: SolutionSource = {
  name: 'Binary search on t',
  approach:
    'If the corner is reachable at time t, it is reachable at any later time too. So binary search t between grid[0][0] and n² - 1. ' +
    'For a guess t, a BFS from the top-left moves only into cells with height ≤ t. Reached the corner: t works, try smaller (hi = t). ' +
    'Not reached: t is too early (lo = t + 1).',
  complexity: { time: 'O(n² log n²)', space: 'O(n²)' },
  functionName: 'swimInWater',
  code: `function swimInWater(grid) {
    const n = grid.length;
    let lo = grid[0][0];
    let hi = n * n - 1;
    while (lo < hi) {
        const t = Math.floor((lo + hi) / 2);
        const seen = new Set([0]);
        const queue = [[0, 0]];
        while (queue.length > 0) {
            const [r, c] = queue.shift();
            for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen.has(nr * n + nc) || grid[nr][nc] > t) {
                    continue;
                }
                seen.add(nr * n + nc);
                queue.push([nr, nc]);
            }
        }
        if (seen.has(n * n - 1)) {
            hi = t;
        } else {
            lo = t + 1;
        }
    }
    return lo;
}`,
  python: {
    functionName: 'swim_in_water',
    approach:
      'If the corner is reachable at time t, it is reachable at any later time too. So binary search t between grid[0][0] and n² - 1. ' +
      'For a guess t, a BFS from the top-left moves only into cells with height ≤ t. Reached the corner: t works, try smaller (hi = t). ' +
      'Not reached: t is too early (lo = t + 1). seen is a set of (r, c) tuples, and the queue is a deque, because popleft is O(1).',
    code: `from collections import deque


def swim_in_water(grid: list[list[int]]) -> int:
    n = len(grid)
    lo = grid[0][0]
    hi = n * n - 1
    while lo < hi:
        t = (lo + hi) // 2
        seen = {(0, 0)}
        queue = deque([(0, 0)])
        while queue:
            r, c = queue.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if (
                    not (0 <= nr < n and 0 <= nc < n)
                    or (nr, nc) in seen
                    or grid[nr][nc] > t
                ):
                    continue
                seen.add((nr, nc))
                queue.append((nr, nc))
        if (n - 1, n - 1) in seen:
            hi = t
        else:
            lo = t + 1
    return lo`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 14, 14, 14, 14, 15, 17, 18, 21, 22, 23, 24, 27],
    convert: (v) => (v.seen ? { ...v, seen: cellNumbers(v) } : v),
    watch: ['lo', 'hi', 't'],
    iterationColumns: ['lo', 'hi', 't'],
  },
  watch: ['lo', 'hi', 't'],
  iterationColumns: ['lo', 'hi', 't'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number | undefined;
    const t = v.t as number | undefined;
    const seen = (v.seen as Set<number> | undefined) ?? new Set<number>();
    const g = gridView('grid-cells', v.grid as Value[][], {
      label: t === undefined ? 'grid (heights)' : `grid (dim: higher than t = ${t}; green: reached)`,
      state: (r, c, x) => (n !== undefined && seen.has(r * n + c) ? 'match' : t !== undefined && (x as number) > t ? 'dim' : undefined),
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
    });
    if (n !== undefined && v.nr !== undefined) pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
    let message: Visual['message'];
    if (ctx.line === 21 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `At t = ${t} the corner is reachable: try earlier`, tone: 'success' } : { text: `At t = ${t} the corner is not reachable: try later`, tone: 'warning' };
      if (n !== undefined) markCell(g, n - 1, n - 1, ctx.cond ? 'match' : 'mismatch');
    }
    const range = n !== undefined && v.lo !== undefined && v.hi !== undefined ? array('t-range', Array.from({ length: n * n }, (_, k) => k), 'possible times (lo..hi)') : undefined;
    if (range) {
      range.compact = true;
      range.cells = range.values.map((_, k) => ({ index: k, state: k < (v.lo as number) || k > (v.hi as number) ? 'dim' : k === t ? 'active' : 'compare' }));
      range.pointers = [{ name: 'lo', index: v.lo as number, color: 'green' }, { name: 'hi', index: v.hi as number, color: 'orange' }];
      if (t !== undefined) range.pointers.push({ name: 't', index: t, color: 'blue' });
    }
    return visual(ctx, [g, range], message);
  },
};

// ════════════════════════════ Solution 2: Dijkstra ════════════════════════════
const dijkstra: SolutionSource = {
  name: 'Dijkstra',
  approach:
    'The cost of a path is its highest cell. A min-heap holds [t, r, c]: the lowest known cost to reach (r, c). Pop the cheapest cell; ' +
    'if it is the corner, its t is the answer. Otherwise push each new neighbor with max(t, its height): entering a higher cell raises the cost. ' +
    'Cells leave the heap in order of cost, so the first time the corner leaves, the cost is the smallest.',
  complexity: { time: 'O(n² log n)', space: 'O(n²)' },
  functionName: 'swimInWater',
  code: `function swimInWater(grid) {
    const n = grid.length;
    const seen = new Set([0]);
    const heap = [[grid[0][0], 0, 0]];
    const before = (a, b) => a[0] < b[0];
    while (heap.length > 0) {
        const [t, r, c] = heapPop(heap, before);
        if (r === n - 1 && c === n - 1) {
            return t;
        }
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen.has(nr * n + nc)) {
                continue;
            }
            seen.add(nr * n + nc);
            heapPush(heap, [Math.max(t, grid[nr][nc]), nr, nc], before);
        }
    }
    return -1;
}${HEAP_CODE}`,
  python: {
    functionName: 'swim_in_water',
    approach:
      'The cost of a path is its highest cell. A min-heap holds (t, r, c): the lowest known cost to reach (r, c). Pop the cheapest cell; ' +
      'if it is the corner, its t is the answer. Otherwise push each new neighbor with max(t, its height): entering a higher cell raises the cost. ' +
      'Cells leave the heap in order of cost, so the first time the corner leaves, the cost is the smallest. ' +
      'heapq compares tuples item by item, so t comes first.',
    code: `import heapq


def swim_in_water(grid: list[list[int]]) -> int:
    n = len(grid)
    seen = {(0, 0)}
    heap = [(grid[0][0], 0, 0)]
    while heap:
        t, r, c = heapq.heappop(heap)
        if r == c == n - 1:
            return t
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if not (0 <= nr < n and 0 <= nc < n) or (nr, nc) in seen:
                continue
            seen.add((nr, nc))
            heapq.heappush(heap, (max(t, grid[nr][nc]), nr, nc))
    return -1`,
    lines: [0, 0, 0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 14, 15, 17, 18, 21],
    convert: (v) => (v.seen ? { ...v, seen: cellNumbers(v) } : v),
    watch: ['t', 'r', 'c', 'heap[0] if heap else None'],
    iterationColumns: ['t', 'r', 'c'],
  },
  watch: ['t', 'r', 'c', 'heap[0]'],
  iterationColumns: ['t', 'r', 'c'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number;
    const seen = (v.seen as Set<number> | undefined) ?? new Set<number>();
    const heap = (v.heap as number[][] | undefined) ?? [];
    const waiting = new Set(heap.map(([, r, c]) => r * n + c));
    const g = gridView('grid-cells', v.grid as Value[][], {
      label: 'grid (yellow: in the heap; faded: done)',
      state: (r, c) => (waiting.has(r * n + c) ? 'compare' : seen.has(r * n + c) ? 'done' : undefined),
      at: { r: v.r as number | undefined, c: v.c as number | undefined },
      atName: 'r,c',
    });
    if (v.nr !== undefined) pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
    let message: Visual['message'];
    if (ctx.line === 9) {
      message = { text: `Reached the corner with the highest cell ${v.t}`, tone: 'success' };
      markCell(g, n - 1, n - 1, 'match');
    }
    if (ctx.line === 7 && heap.length) message = { text: `The cheapest cell to reach next costs ${heap[0][0]}`, tone: 'info' };
    const show = (x: Value) => `${(x as number[])[1]},${(x as number[])[2]} t${(x as number[])[0]}`;
    return visual(ctx, [g, ...drawHeap('heap', heap, 'min-heap of [t, r, c] (cell, cost)', show)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const swimInRisingWater = defineProblem({
  id: 'swim-in-rising-water',
  title: 'Swim in Rising Water',
  difficulty: 'Hard',
  category: 'Advanced Graphs',
  url: 'https://neetcode.io/problems/swim-in-rising-water',
  description:
    'You are given an n × n grid of distinct heights from 0 to n² - 1. At time t the water is at level t, and you can swim from a cell ' +
    'to a side-by-side cell if both heights are at most t. Swimming takes no time. Starting at the top-left cell, return the least time ' +
    'at which you can reach the bottom-right cell.',
  solutions: [binarySearch, dijkstra],
});
