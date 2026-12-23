import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { visual } from './draw';
import { timeline } from './intervals';

/*
 * Insert Interval (NeetCode 150 · Intervals)
 * The intervals are sorted and do not overlap. Insert a new one and merge where needed.
 *
 * Two solutions:
 * - Add, sort and merge: append it, sort again, and merge like Merge Intervals (O(n log n))
 * - One pass:            copy the intervals before it, merge the ones that overlap it, copy the rest (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 3], [4, 6]], [2, 5]], expected: [[1, 6]] },
  { name: 'Example 2', args: [[[1, 2], [3, 5], [9, 10]], [6, 7]], expected: [[1, 2], [3, 5], [6, 7], [9, 10]] },
];

// ════════════════════════════ Solution 1: Add, sort and merge ════════════════════════════
const SORT_CODE = `function insert(intervals, newInterval) {
    const all = [...intervals, newInterval].sort((a, b) => a[0] - b[0]);
    const res = [];
    for (const [start, end] of all) {
        const last = res[res.length - 1];
        if (last !== undefined && start <= last[1]) {
            last[1] = Math.max(last[1], end);
        } else {
            res.push([start, end]);
        }
    }
    return res;
}`;

const addSortMerge: SolutionSource = {
  name: 'Add, sort and merge',
  approach:
    'Put the new interval in with the others and sort by start. Then sweep: if an interval starts before the last result ends, or at the same point, ' +
    'they overlap, so stretch the last result. Otherwise it starts a new result.',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'insert',
  code: SORT_CODE,
  python: {
    functionName: 'insert',
    approach:
      'Put the new interval in with the others and sort. Python compares lists item by item, so sorted() orders them by start. ' +
      'Then sweep: if an interval starts before the last result, res[-1], ends, or at the same point, they overlap, so stretch the last result. ' +
      'Otherwise it starts a new result.',
    code: `def insert(intervals: list[list[int]], new_interval: list[int]) -> list[list[int]]:
    by_start = sorted(intervals + [new_interval])
    res = []
    for start, end in by_start:
        if res and start <= res[-1][1]:
            res[-1][1] = max(res[-1][1], end)
        else:
            res.append([start, end])
    return res`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 12],
    vars: { new_interval: 'newInterval', by_start: 'all' },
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
    const all = v.all as number[][] | undefined;
    const nw = v.newInterval as number[];
    const k = ctx.loop?.line === lineOf(SORT_CODE, 'for (const [start, end]') ? ctx.loop.index : undefined;
    const input = all ?? [...(v.intervals as number[][]), nw];
    const t = timeline('all-timeline', all ? 'all (sorted by start; green: the new interval)' : 'intervals and the new interval (green)', input, {
      state: (i) => (i === k ? 'active' : input[i] === nw ? 'match' : k !== undefined && i < k ? 'done' : 'compare'),
      tags: [['now', k, 'blue']],
    });
    const res = v.res as number[][] | undefined;
    const r = res ? timeline('res-timeline', 'res', res, { state: (i) => (i === res.length - 1 ? 'active' : 'match') }) : undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(SORT_CODE, 'if (last !== undefined') && ctx.kind === 'test') {
      message = ctx.cond ? { text: `[${v.start}, ${v.end}] overlaps [${(v.last as number[])[0]}, ${(v.last as number[])[1]}]: merge`, tone: 'warning' } : { text: `[${v.start}, ${v.end}] starts a new interval`, tone: 'info' };
    }
    return visual(ctx, [t, r], message);
  },
};

// ════════════════════════════ Solution 2: One pass ════════════════════════════
const PASS_CODE = `function insert(intervals, newInterval) {
    const res = [];
    let [start, end] = newInterval;
    let i = 0;
    while (i < intervals.length && intervals[i][1] < start) {
        res.push(intervals[i]);
        i++;
    }
    while (i < intervals.length && intervals[i][0] <= end) {
        start = Math.min(start, intervals[i][0]);
        end = Math.max(end, intervals[i][1]);
        i++;
    }
    res.push([start, end]);
    while (i < intervals.length) {
        res.push(intervals[i]);
        i++;
    }
    return res;
}`;

const onePass: SolutionSource = {
  name: 'One pass',
  approach:
    'The intervals are already sorted. First copy every interval that ends before the new one starts. Then every interval that starts ' +
    'before the new one ends, or at the same point, overlaps it: grow [start, end] to cover it. Add the grown interval, then copy the rest.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'insert',
  code: PASS_CODE,
  python: {
    functionName: 'insert',
    approach:
      'The intervals are already sorted. First copy every interval that ends before the new one starts. Then every interval that starts ' +
      'before the new one ends, or at the same point, overlaps it: grow [start, end] to cover it. Add the grown interval. ' +
      'The rest, intervals[i:], is copied in one step with extend.',
    code: `def insert(intervals: list[list[int]], new_interval: list[int]) -> list[list[int]]:
    res = []
    start, end = new_interval
    i = 0
    while i < len(intervals) and intervals[i][1] < start:
        res.append(intervals[i])
        i += 1
    while i < len(intervals) and intervals[i][0] <= end:
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    res.append([start, end])
    res.extend(intervals[i:])
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 19],
    vars: { new_interval: 'newInterval' },
    watch: ['i', 'start', 'end', 'res'],
    iterationColumns: ['i', 'start', 'end'],
  },
  watch: ['i', 'start', 'end', 'res'],
  iterationColumns: ['i', 'start', 'end'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const intervals = v.intervals as number[][];
    const i = v.i as number | undefined;
    const start = v.start as number | undefined;
    const end = v.end as number | undefined;
    const rows = start !== undefined ? [...intervals, [start, end!]] : intervals;
    const L = (t: string) => ctx.line === lineOf(PASS_CODE, t);
    const t = timeline('intervals-timeline', 'intervals (green: [start, end], the new interval as it grows)', rows, {
      state: (k) => (k === intervals.length ? 'match' : i !== undefined && k < i ? 'done' : k === i ? 'active' : 'compare'),
      tags: [['i', i !== undefined && i < intervals.length ? i : undefined, 'blue']],
    });
    const res = v.res as number[][] | undefined;
    const r = res && res.length ? timeline('res-timeline', 'res', res, { state: () => 'match' }) : undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(PASS_CODE, 'res.push(intervals[i]);', 1)) message = { text: `[${intervals[i!]}] ends before ${start}: copy it`, tone: 'info' };
    if (ctx.line === lineOf(PASS_CODE, 'res.push(intervals[i]);', 2)) message = { text: `[${intervals[i!]}] starts after the new interval: copy it`, tone: 'info' };
    if (L('start = Math.min')) message = { text: `[${intervals[i!]}] overlaps [${start}, ${end}]: merge them`, tone: 'warning' };
    if (L('res.push([start, end])')) message = { text: `Add the merged interval [${start}, ${end}]`, tone: 'success' };
    return visual(ctx, [t, r], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const insertInterval = defineProblem({
  id: 'insert-interval',
  title: 'Insert Interval',
  difficulty: 'Medium',
  category: 'Intervals',
  url: 'https://neetcode.io/problems/insert-new-interval',
  description:
    'You are given a list of non-overlapping intervals sorted by start, and a new interval. Insert the new interval, ' +
    'merging any intervals that overlap, so the list stays sorted and non-overlapping. Return the new list. ' +
    'Intervals that touch, like [1, 2] and [2, 3], overlap.',
  solutions: [addSortMerge, onePass],
});
