import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf } from './dp';
import { visual } from './draw';
import { timeline } from './intervals';

/*
 * Non-overlapping Intervals (NeetCode 150 · Intervals)
 * Remove the fewest intervals so the rest do not overlap. That is: keep the most non-overlapping intervals.
 * Touching intervals, like [1, 2] and [2, 4], do not overlap here.
 *
 * Two solutions:
 * - DP:            sorted by start, dp[i] = the most intervals kept, ending with interval i (O(n²))
 * - Greedy by end: sorted by end, keep every interval that starts after the last kept one ends (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 2], [2, 4], [1, 4]]], expected: 1 },
  { name: 'Example 2', args: [[[1, 2], [2, 4]]], expected: 0 },
  { name: 'Several overlaps', args: [[[1, 2], [2, 3], [3, 4], [1, 3]]], expected: 1 },
];

// ════════════════════════════ Solution 1: DP ════════════════════════════
const DP_CODE = `function eraseOverlapIntervals(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
    const n = sorted.length;
    const dp = new Array(n).fill(1);
    let most = 0;
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < i; j++) {
            if (sorted[j][1] <= sorted[i][0]) {
                dp[i] = Math.max(dp[i], dp[j] + 1);
            }
        }
        most = Math.max(most, dp[i]);
    }
    return n - most;
}`;

const dp: SolutionSource = {
  name: 'DP',
  approach:
    'Sort by start. dp[i] is the most non-overlapping intervals we can keep if interval i is the last one kept. ' +
    'Alone it gives 1. Any earlier j that ends by the time i starts can come before it: dp[j] + 1. ' +
    'Keep the best over all i; the rest must be removed.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'eraseOverlapIntervals',
  code: DP_CODE,
  python: {
    functionName: 'erase_overlap_intervals',
    code: `def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    by_start = sorted(intervals)
    n = len(by_start)
    dp = [1] * n
    most = 0
    for i in range(n):
        for j in range(i):
            if by_start[j][1] <= by_start[i][0]:
                dp[i] = max(dp[i], dp[j] + 1)
        most = max(most, dp[i])
    return n - most`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 14],
    vars: { by_start: 'sorted' },
    watch: ['i', 'j', 'dp', 'most'],
    iterationColumns: ['i', 'dp[i]', 'most'],
  },
  watch: ['i', 'j', 'dp', 'most'],
  iterationColumns: ['i', 'dp[i]', 'most'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = (v.sorted as number[][] | undefined) ?? (v.intervals as number[][]);
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const n = sorted.length;
    const testing = ctx.line === lineOf(DP_CODE, 'if (sorted[j][1]') && ctx.kind === 'test';
    const t = timeline('sorted-timeline', v.sorted ? 'sorted by start' : 'intervals', sorted, {
      state: (k) => (k === i ? 'active' : testing && k === j ? (ctx.cond ? 'match' : 'mismatch') : 'compare'),
      tags: [['i', i !== undefined && i < n ? i : undefined, 'blue'], ['j', i !== undefined && i < n && j !== undefined && j < i ? j : undefined, 'orange']],
    });
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `[${sorted[j!]}] ends by the time [${sorted[i!]}] starts: it can come before`, tone: 'success' } : { text: `[${sorted[j!]}] overlaps [${sorted[i!]}]`, tone: 'info' };
    const d = v.dp as number[] | undefined;
    const row = d ? dpRow('dp-row', d, 'dp (most kept, ending with each interval)', { at: i !== undefined && i < n ? i : undefined, reads: testing ? [j] : [] }) : undefined;
    return visual(ctx, [t, row], message);
  },
};

// ════════════════════════════ Solution 2: Greedy by end ════════════════════════════
const GREEDY_CODE = `function eraseOverlapIntervals(intervals) {
    const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
    let removed = 0;
    let lastEnd = -Infinity;
    for (const [start, end] of sorted) {
        if (start >= lastEnd) {
            lastEnd = end;
        } else {
            removed++;
        }
    }
    return removed;
}`;

const greedyByEnd: SolutionSource = {
  name: 'Greedy by end',
  approach:
    'Sort by end. The interval that ends first leaves the most room for the rest, so keeping it is never worse. Then keep every interval ' +
    'that starts at or after the last kept end, and remove the others.',
  complexity: { time: 'O(n log n)', space: 'O(n) for the sorted copy' },
  functionName: 'eraseOverlapIntervals',
  code: GREEDY_CODE,
  python: {
    functionName: 'erase_overlap_intervals',
    approach:
      'Sort by end: the key function tells sorted() to compare the second item. The interval that ends first leaves the most room for the rest, ' +
      'so keeping it is never worse. Then keep every interval that starts at or after the last kept end, and remove the others.',
    code: `def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    by_end = sorted(intervals, key=lambda x: x[1])
    removed = 0
    last_end = float("-inf")
    for start, end in by_end:
        if start >= last_end:
            last_end = end
        else:
            removed += 1
    return removed`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12],
    vars: { by_end: 'sorted', last_end: 'lastEnd' },
    watch: ['start', 'end', 'last_end', 'removed'],
    iterationColumns: ['start', 'end', 'last_end', 'removed'],
  },
  watch: ['start', 'end', 'lastEnd', 'removed'],
  iterationColumns: ['start', 'end', 'lastEnd', 'removed'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = (v.sorted as number[][] | undefined) ?? (v.intervals as number[][]);
    const k = ctx.loop?.line === lineOf(GREEDY_CODE, 'for (const [start, end]') ? ctx.loop.index : undefined;
    const t = timeline('sorted-timeline', v.sorted ? `sorted by end (removed so far: ${v.removed})` : 'intervals', sorted, {
      state: (idx) => (idx === k ? 'active' : k !== undefined && idx < k ? 'done' : 'compare'),
      tags: [['now', k, 'blue']],
      marks: [['lastEnd', v.lastEnd === -Infinity ? undefined : (v.lastEnd as number), 'green']],
    });
    let message: Visual['message'];
    if (ctx.line === lineOf(GREEDY_CODE, 'if (start >= lastEnd)') && ctx.kind === 'test') message = ctx.cond ? { text: `[${v.start}, ${v.end}] starts after the last kept end: keep it`, tone: 'success' } : { text: `[${v.start}, ${v.end}] overlaps the last kept interval: remove it`, tone: 'danger' };
    return visual(ctx, [t], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const nonOverlappingIntervals = defineProblem({
  id: 'non-overlapping-intervals',
  title: 'Non-overlapping Intervals',
  difficulty: 'Medium',
  category: 'Intervals',
  url: 'https://neetcode.io/problems/non-overlapping-intervals',
  description:
    'You are given an array of intervals [start, end]. Return the fewest intervals to remove so the rest do not overlap. ' +
    'Intervals that only touch, like [1, 2] and [2, 3], do not overlap.',
  solutions: [dp, greedyByEnd],
});
