import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';
import { drawHeap, HEAP_CODE } from './heap';
import { timeline } from './intervals';

/*
 * Minimum Interval to Include Each Query (NeetCode 150 · Intervals)
 * For each query, the size of the smallest interval that contains it (size = end - start + 1), or -1.
 *
 * Two solutions:
 * - Brute force: for each query, check every interval (O(n · q))
 * - Sort and heap: answer the queries in sorted order; a min-heap by size holds the intervals that have started.
 *                  Pop the ones that ended before the query; the top is the answer (O(n log n + q log q))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 3], [2, 3], [3, 7], [6, 6]], [2, 3, 1, 7, 6, 8]], expected: [2, 2, 3, 5, 1, -1] },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function minInterval(intervals, queries) {
    const res = [];
    for (const q of queries) {
        let best = -1;
        for (const [start, end] of intervals) {
            if (start <= q && q <= end) {
                const size = end - start + 1;
                if (best === -1 || size < best) {
                    best = size;
                }
            }
        }
        res.push(best);
    }
    return res;
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach: 'For each query q, check every interval. If it contains q, its size is end - start + 1. Keep the smallest, or -1 if none contains q.',
  complexity: { time: 'O(n · q)', space: 'O(1) besides the output' },
  functionName: 'minInterval',
  code: BRUTE_CODE,
  python: {
    functionName: 'min_interval',
    code: `def min_interval(intervals: list[list[int]], queries: list[int]) -> list[int]:
    res = []
    for q in queries:
        best = -1
        for start, end in intervals:
            if start <= q <= end:
                size = end - start + 1
                if best == -1 or size < best:
                    best = size
        res.append(best)
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 13, 15],
    watch: ['q', 'start', 'end', 'best'],
    iterationColumns: ['q', 'best', 'res'],
  },
  watch: ['q', 'start', 'end', 'best'],
  iterationColumns: ['q', 'best', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const intervals = v.intervals as number[][];
    const queries = v.queries as number[];
    const qi = ctx.loop?.line === lineOf(BRUTE_CODE, 'for (const q') ? ctx.loop.index : undefined;
    const ii = ctx.loop?.line === lineOf(BRUTE_CODE, 'for (const [start, end]') ? ctx.loop.index : undefined;
    const testing = ctx.line === lineOf(BRUTE_CODE, 'if (start <= q') && ctx.kind === 'test';
    const t = timeline('intervals-timeline', 'intervals', intervals, {
      points: queries,
      state: (k) => (k === ii ? (testing ? (ctx.cond ? 'match' : 'mismatch') : 'active') : 'compare'),
      tags: [['now', ii, 'blue']],
      marks: [['q', v.q as number | undefined, 'orange']],
    });
    const qs = array('queries', queries);
    const qIndex = ctx.loop?.line === lineOf(BRUTE_CODE, 'for (const q') ? qi : (v.res as number[] | undefined)?.length;
    pointer(qs, 'q', v.q !== undefined && qIndex !== undefined && qIndex < queries.length ? qIndex : undefined, 'orange');
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `[${v.start}, ${v.end}] contains ${v.q}: size ${(v.end as number) - (v.start as number) + 1}`, tone: 'success' } : { text: `[${v.start}, ${v.end}] does not contain ${v.q}`, tone: 'info' };
    const res = v.res as Value[] | undefined;
    return visual(ctx, [t, qs, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Sort and heap ════════════════════════════
const HEAP_SOLUTION_CODE = `function minInterval(intervals, queries) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
    const order = queries.map((q, k) => k).sort((a, b) => queries[a] - queries[b]);
    const res = new Array(queries.length).fill(-1);
    const heap = [];
    const before = (a, b) => a[0] < b[0];
    let i = 0;
    for (const k of order) {
        const q = queries[k];
        while (i < sorted.length && sorted[i][0] <= q) {
            const [start, end] = sorted[i];
            heapPush(heap, [end - start + 1, end], before);
            i++;
        }
        while (heap.length > 0 && heap[0][1] < q) {
            heapPop(heap, before);
        }
        if (heap.length > 0) {
            res[k] = heap[0][0];
        }
    }
    return res;
}${HEAP_CODE}`;

const sortAndHeap: SolutionSource = {
  name: 'Sort and heap',
  approach:
    'Sort the intervals by start, and answer the queries from smallest to largest (remembering their places). For a query q, push every interval ' +
    'that starts by q onto a min-heap of [size, end]. Then pop the smallest while it ends before q: it can never contain a later query either. ' +
    'The top of the heap, if any, is the smallest interval that contains q.',
  complexity: { time: 'O(n log n + q log q)', space: 'O(n + q)' },
  functionName: 'minInterval',
  code: HEAP_SOLUTION_CODE,
  python: {
    functionName: 'min_interval',
    approach:
      'Sort the intervals by start, and answer the queries from smallest to largest (remembering their places). For a query q, push every interval ' +
      'that starts by q onto a min-heap of (size, end). Then pop the smallest while it ends before q: it can never contain a later query either. ' +
      'The top of the heap, if any, is the smallest interval that contains q. ' +
      'heapq compares tuples item by item, so with the size first, the smallest interval is on top.',
    code: `import heapq


def min_interval(intervals: list[list[int]], queries: list[int]) -> list[int]:
    by_start = sorted(intervals)
    order = sorted(range(len(queries)), key=lambda k: queries[k])
    res = [-1] * len(queries)
    heap = []
    i = 0
    for k in order:
        q = queries[k]
        while i < len(by_start) and by_start[i][0] <= q:
            start, end = by_start[i]
            heapq.heappush(heap, (end - start + 1, end))
            i += 1
        while heap and heap[0][1] < q:
            heapq.heappop(heap)
        if heap:
            res[k] = heap[0][0]
    return res`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 15, 16, 18, 19, 22],
    vars: { by_start: 'sorted' },
    watch: ['q', 'i', 'heap[0] if heap else None', 'res'],
    iterationColumns: ['q', 'res'],
  },
  watch: ['q', 'i', 'heap[0]', 'res'],
  iterationColumns: ['q', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = (v.sorted as number[][] | undefined) ?? (v.intervals as number[][]);
    const queries = v.queries as number[];
    const i = (v.i as number | undefined) ?? 0;
    const heap = (v.heap as number[][] | undefined) ?? [];
    const t = timeline('sorted-timeline', 'intervals sorted by start (faded: pushed already)', sorted, {
      points: queries,
      state: (k) => (k < i ? 'done' : 'compare'),
      tags: [['i', v.heap ? i : undefined, 'blue']],
      marks: [['q', v.q as number | undefined, 'orange']],
    });
    const qs = array('queries', queries);
    const k = v.k as number | undefined;
    if (k !== undefined) {
      mark(qs, [[k, 'active']]);
      lift(qs, k);
      pointer(qs, 'k', k, 'orange');
    }
    let message: Visual['message'];
    if (ctx.line === lineOf(HEAP_SOLUTION_CODE, 'heapPop(heap, before);')) message = { text: `The smallest interval ends at ${heap[0]?.[1]}, before ${v.q}: drop it`, tone: 'warning' };
    if (ctx.line === lineOf(HEAP_SOLUTION_CODE, 'res[k] = heap[0][0]')) message = { text: `The smallest interval that contains ${v.q} has size ${heap[0][0]}`, tone: 'success' };
    const show = (x: Value) => `size ${(x as number[])[0]}, end ${(x as number[])[1]}`;
    const res = v.res as Value[] | undefined;
    return visual(ctx, [t, qs, ...(v.heap ? drawHeap('heap', heap, 'min-heap of [size, end]', show) : []), res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const minimumIntervalToIncludeEachQuery = defineProblem({
  id: 'minimum-interval-to-include-each-query',
  title: 'Minimum Interval to Include Each Query',
  difficulty: 'Hard',
  category: 'Intervals',
  url: 'https://neetcode.io/problems/minimum-interval-including-query',
  description:
    'You are given intervals [start, end] and an array queries. The size of an interval is end - start + 1. For each query, ' +
    'return the size of the smallest interval that contains it, or -1 if none does.',
  solutions: [bruteForce, sortAndHeap],
});
