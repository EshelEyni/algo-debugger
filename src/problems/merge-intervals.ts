import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { visual } from './draw';
import { timeline } from './intervals';

/*
 * Merge Intervals (NeetCode 150 · Intervals)
 * Merge every group of overlapping intervals into one.
 *
 * Two solutions:
 * - Brute force:  find any overlapping pair, merge it, and start over, until no pair overlaps (O(n³))
 * - Sort and sweep: sorted by start, an interval can only overlap the last merged one (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 3], [1, 5], [6, 7]]], expected: [[1, 5], [6, 7]] },
  { name: 'Example 2', args: [[[1, 2], [2, 3]]], expected: [[1, 3]] },
  { name: 'Out of order', args: [[[8, 10], [1, 3], [2, 6], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function merge(intervals) {
    const list = intervals.map((x) => [...x]);
    let changed = true;
    while (changed) {
        changed = false;
        for (let i = 0; i < list.length && !changed; i++) {
            for (let j = i + 1; j < list.length && !changed; j++) {
                if (list[i][0] <= list[j][1] && list[j][0] <= list[i][1]) {
                    list[i] = [Math.min(list[i][0], list[j][0]), Math.max(list[i][1], list[j][1])];
                    list.splice(j, 1);
                    changed = true;
                }
            }
        }
    }
    return list.sort((a, b) => a[0] - b[0]);
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Look for any two intervals that overlap (each starts before the other ends, or at the same point). Replace them with one interval that covers both, ' +
    'and start the search again. When a full search finds no overlapping pair, sort what is left.',
  complexity: { time: 'O(n³)', space: 'O(n)' },
  functionName: 'merge',
  code: BRUTE_CODE,
  python: {
    functionName: 'merge',
    code: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    merged = intervals[:]
    changed = True
    while changed:
        changed = False
        for i in range(len(merged)):
            for j in range(i + 1, len(merged)):
                a, b = merged[i], merged[j]
                if a[0] <= b[1] and b[0] <= a[1]:
                    merged[i] = [min(a[0], b[0]), max(a[1], b[1])]
                    del merged[j]
                    changed = True
                    break
            if changed:
                break
    merged.sort()
    return merged`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11, 11, 6, 6, 16, 16],
    vars: { merged: 'list' },
    watch: ['i', 'j', 'merged'],
    iterationColumns: ['merged'],
  },
  watch: ['i', 'j', 'list'],
  iterationColumns: ['list'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const list = (v.list as number[][] | undefined) ?? (v.intervals as number[][]);
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const testing = ctx.line === lineOf(BRUTE_CODE, 'if (list[i][0] <= list[j][1]') && ctx.kind === 'test';
    const t = timeline('list-timeline', 'list', list, {
      state: (k) => (testing && (k === i || k === j) ? (ctx.cond ? 'mismatch' : 'active') : 'compare'),
      tags: [['i', i !== undefined && i < list.length ? i : undefined, 'blue'], ['j', j !== undefined && j < list.length ? j : undefined, 'orange']],
    });
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `[${list[i!]}] and [${list[j!]}] overlap: merge them and search again`, tone: 'warning' } : { text: `[${list[i!]}] and [${list[j!]}] do not overlap`, tone: 'info' };
    return visual(ctx, [t], message);
  },
};

// ════════════════════════════ Solution 2: Sort and sweep ════════════════════════════
const SWEEP_CODE = `function merge(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
    const res = [];
    for (const [start, end] of sorted) {
        const last = res[res.length - 1];
        if (last !== undefined && start <= last[1]) {
            last[1] = Math.max(last[1], end);
        } else {
            res.push([start, end]);
        }
    }
    return res;
}`;

const sortSweep: SolutionSource = {
  name: 'Sort and sweep',
  approach:
    'Sort by start. Then each interval can only overlap the last merged one: every earlier result ends before it. ' +
    'If it starts before the last result ends, or at the same point, stretch the last result\'s end. Otherwise it starts a new result.',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'merge',
  code: SWEEP_CODE,
  python: {
    functionName: 'merge',
    approach:
      'Sort by start. Python compares lists item by item, so sorted() does that without a key. ' +
      'Then each interval can only overlap the last merged one, res[-1]: every earlier result ends before it. ' +
      'If it starts before the last result ends, or at the same point, stretch the last result\'s end. Otherwise it starts a new result.',
    code: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    by_start = sorted(intervals)
    res = []
    for start, end in by_start:
        if res and start <= res[-1][1]:
            res[-1][1] = max(res[-1][1], end)
        else:
            res.append([start, end])
    return res`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 12],
    vars: { by_start: 'sorted' },
    // Python uses res[-1] where the JavaScript has a variable.
    convert: (v) => (Array.isArray(v.res) && v.res.length ? { ...v, last: v.res[v.res.length - 1] } : v),
    watch: ['start', 'end', 'res[-1] if res else None', 'res'],
    iterationColumns: ['start', 'end', 'res'],
  },
  watch: ['start', 'end', 'last', 'res'],
  iterationColumns: ['start', 'end', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = (v.sorted as number[][] | undefined) ?? (v.intervals as number[][]);
    const k = ctx.loop?.line === lineOf(SWEEP_CODE, 'for (const [start, end]') ? ctx.loop.index : undefined;
    const t = timeline('sorted-timeline', v.sorted ? 'sorted by start' : 'intervals', sorted, {
      state: (i) => (k !== undefined && i < k ? 'done' : i === k ? 'active' : 'compare'),
      tags: [['now', k, 'blue']],
    });
    const res = v.res as number[][] | undefined;
    const r = res ? timeline('res-timeline', 'res', res, { state: (i) => (i === res.length - 1 ? 'active' : 'match') }) : undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(SWEEP_CODE, 'if (last !== undefined') && ctx.kind === 'test') {
      message = ctx.cond ? { text: `[${v.start}, ${v.end}] overlaps [${v.last}]: merge`, tone: 'warning' } : { text: `[${v.start}, ${v.end}] starts a new interval`, tone: 'info' };
    }
    return visual(ctx, [t, r], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const mergeIntervals = defineProblem({
  id: 'merge-intervals',
  title: 'Merge Intervals',
  difficulty: 'Medium',
  category: 'Intervals',
  url: 'https://neetcode.io/problems/merge-intervals',
  description:
    'You are given an array of intervals [start, end]. Merge all overlapping intervals, and return the non-overlapping intervals that cover ' +
    'the same points, sorted by start. Intervals that touch, like [1, 2] and [2, 3], overlap.',
  solutions: [bruteForce, sortSweep],
});
