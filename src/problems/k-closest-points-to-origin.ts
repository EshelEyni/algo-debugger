import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * K Closest Points to Origin (NeetCode 150 · Heap / Priority Queue)
 * Compare squared distances x² + y²: the square root does not change which point is closer.
 *
 * Two solutions:
 * - Sort by distance:   sort all points, take the first k (O(n log n))
 * - Max-heap of size k: keep the k closest so far; the farthest of them is on top, ready to be dropped (O(n log k))
 *
 * Any order of the answer is accepted. Each solution's cases list the order that solution returns.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const EX1 = [[[0, 2], [2, 2]], 1];
const EX2 = [[[0, 2], [2, 0], [2, 2]], 2];
const EX3 = [[[3, 3], [5, -1], [-2, 4]], 2];

const pt = (item: Value) => {
  const [d, x, y] = item as number[];
  return `${x},${y} d${d}`;
};

// ════════════════════════════ Solution 1: Sort by distance ════════════════════════════
const sortAll: SolutionSource = {
  name: 'Sort by distance',
  approach:
    'Make an item [x² + y², x, y] for every point, sort the items by their squared distance, and return the points of the first k.',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'kClosest',
  code: `function kClosest(points, k) {
    const items = [];
    for (const [x, y] of points) {
        items.push([x * x + y * y, x, y]);
    }
    items.sort((a, b) => a[0] - b[0]);
    const res = [];
    for (let i = 0; i < k; i++) {
        res.push([items[i][1], items[i][2]]);
    }
    return res;
}`,
  python: {
    functionName: 'k_closest',
    approach:
      'Make a tuple (x² + y², x, y) for every point, sort the tuples, and return the points of the first k. ' +
      'Python compares tuples item by item. So with the squared distance first, sort() needs no key.',
    code: `def k_closest(points: list[list[int]], k: int) -> list[list[int]]:
    items = []
    for x, y in points:
        items.append((x * x + y * y, x, y))
    items.sort()
    res = []
    for i in range(k):
        res.append([items[i][1], items[i][2]])
    return res`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 11],
    watch: ['x', 'y', 'items'],
    iterationColumns: ['x', 'y', 'i'],
  },
  watch: ['x', 'y', 'items'],
  iterationColumns: ['x', 'y', 'i'],
  cases: [
    { name: 'Example 1', args: EX1, expected: [[0, 2]] },
    { name: 'Example 2', args: EX2, expected: [[0, 2], [2, 0]] },
    { name: 'Negative values', args: EX3, expected: [[3, 3], [-2, 4]] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const items = v.items as Value[] | undefined;
    const a = items ? { ...array('items-list', items.map(pt), 'items: point, d = x² + y²'), compact: true } : undefined;
    let message: Visual['message'];
    if (a && v.i !== undefined) {
      mark(a, range(0, v.i as number, 'match'));
      pointer(a, 'i', v.i as number, 'blue');
      if (ctx.line === 9) lift(a, v.i as number);
    }
    if (ctx.line === 7) message = { text: `Sorted by distance: the first ${v.k} are the answer`, tone: 'info' };
    const res = v.res as Value[] | undefined;
    return visual(ctx, [a, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Max-heap of size k ════════════════════════════
const heapK: SolutionSource = {
  name: 'Max-heap of size k',
  approach:
    'Go through the points and keep the k closest so far in a max-heap ordered by distance. Its top is the farthest of the k. ' +
    'Push each point; when the heap holds k + 1 points, pop the top, the farthest, which can not be among the k closest.',
  complexity: { time: 'O(n log k)', space: 'O(k)' },
  functionName: 'kClosest',
  code: `function kClosest(points, k) {
    const heap = [];
    const before = (a, b) => a[0] > b[0];
    for (const [x, y] of points) {
        heapPush(heap, [x * x + y * y, x, y], before);
        if (heap.length > k) {
            heapPop(heap, before);
        }
    }
    return heap.map(([, x, y]) => [x, y]);
}${HEAP_CODE}`,
  python: {
    functionName: 'k_closest',
    approach:
      'Go through the points and keep the k closest so far in a max-heap ordered by distance. Its top is the farthest of the k. ' +
      'Push each point; when the heap holds k + 1 points, pop the top, the farthest, which can not be among the k closest. ' +
      'heapq has only a min-heap. So the heap stores the negative distance, and the farthest point becomes the smallest item.',
    code: `import heapq


def k_closest(points: list[list[int]], k: int) -> list[list[int]]:
    heap = []  # max-heap: holds negative distances
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heapq.heappop(heap)
    return [[x, y] for _, x, y in heap]`,
    lines: [0, 0, 0, 1, 2, 4, 5, 6, 7, 10],
    convert: (v) => (v.heap ? { ...v, heap: (v.heap as number[][]).map(([d, x, y]) => [-d, x, y]) } : v),
    watch: ['x', 'y', 'heap[0] if heap else None'],
    iterationColumns: ['x', 'y', 'len(heap)'],
  },
  watch: ['x', 'y', 'heap[0]'],
  iterationColumns: ['x', 'y', 'heap.length'],
  cases: [
    { name: 'Example 1', args: EX1, expected: [[0, 2]] },
    { name: 'Example 2', args: EX2, expected: [[0, 2], [2, 0]] },
    { name: 'Negative values', args: EX3, expected: [[-2, 4], [3, 3]] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if (ctx.line === 7) message = { text: `${(v.heap as Value[]).length} points: drop the farthest, ${pt((v.heap as Value[])[0])}`, tone: 'warning' };
    return visual(ctx, drawHeap('heap', v.heap as Value[], 'max-heap by distance (top = the farthest kept)', pt), message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const kClosestPointsToOrigin = defineProblem({
  id: 'k-closest-points-to-origin',
  title: 'K Closest Points to Origin',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  url: 'https://neetcode.io/problems/k-closest-points-to-origin',
  description:
    'You are given an array of points [x, y] on a plane and an integer k. Return the k points closest to the origin (0, 0), ' +
    'by Euclidean distance. You may return them in any order.',
  solutions: [sortAll, heapK],
});
