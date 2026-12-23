import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { visual } from './draw';
import { timeline } from './intervals';

/*
 * Meeting Rooms (NeetCode 150 · Intervals)
 * Can one person attend every meeting? Only if no two meetings overlap. A meeting may start when another ends.
 *
 * Two solutions:
 * - Brute force:  compare every pair of meetings (O(n²))
 * - Sort by start: after sorting, only neighbors can overlap (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[0, 30], [5, 10], [15, 20]]], expected: false },
  { name: 'Example 2', args: [[[5, 8], [9, 15]]], expected: true },
  { name: 'Back to back', args: [[[10, 12], [1, 5], [5, 10]]], expected: true },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function canAttendMeetings(intervals) {
    for (let i = 0; i < intervals.length; i++) {
        for (let j = i + 1; j < intervals.length; j++) {
            const [a, b] = [intervals[i], intervals[j]];
            if (a[0] < b[1] && b[0] < a[1]) {
                return false;
            }
        }
    }
    return true;
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach: 'Two meetings overlap when each starts before the other ends. Check every pair. If any pair overlaps, the answer is false.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'canAttendMeetings',
  code: BRUTE_CODE,
  python: {
    functionName: 'can_attend_meetings',
    approach:
      'Two meetings overlap when each starts before the other ends. Check every pair. If any pair overlaps, the answer is False. ' +
      'itertools.combinations(intervals, 2) gives the same pairs without indexes.',
    code: `def can_attend_meetings(intervals: list[list[int]]) -> bool:
    for i in range(len(intervals)):
        for j in range(i + 1, len(intervals)):
            a, b = intervals[i], intervals[j]
            if a[0] < b[1] and b[0] < a[1]:
                return False
    return True`,
    lines: [1, 2, 3, 4, 5, 6, 10],
    watch: ['i', 'j', 'a', 'b'],
    iterationColumns: ['i', 'intervals[i]'],
  },
  watch: ['i', 'j', 'a', 'b'],
  iterationColumns: ['i', 'intervals[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const list = v.intervals as number[][];
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const n = list.length;
    const testing = ctx.line === lineOf(BRUTE_CODE, 'if (a[0] < b[1]') && ctx.kind === 'test';
    const t = timeline('meetings-timeline', 'meetings', list, {
      state: (k) => (testing && (k === i || k === j) ? (ctx.cond ? 'mismatch' : 'match') : k === i || k === j ? 'active' : 'compare'),
      tags: [['i', i !== undefined && i < n ? i : undefined, 'blue'], ['j', i !== undefined && i < n && j !== undefined && j < n ? j : undefined, 'orange']],
    });
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `[${v.a}] and [${v.b}] overlap`, tone: 'danger' } : { text: `[${v.a}] and [${v.b}] do not overlap`, tone: 'info' };
    return visual(ctx, [t], message);
  },
};

// ════════════════════════════ Solution 2: Sort by start ════════════════════════════
const SORT_CODE = `function canAttendMeetings(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < sorted.length; i++) {
        if (sorted[i][0] < sorted[i - 1][1]) {
            return false;
        }
    }
    return true;
}`;

const sortByStart: SolutionSource = {
  name: 'Sort by start',
  approach:
    'Sort the meetings by start. If any meetings overlap, then some meeting starts before the one just before it ends. ' +
    'So it is enough to compare each meeting with the previous one.',
  complexity: { time: 'O(n log n)', space: 'O(n) for the sorted copy' },
  functionName: 'canAttendMeetings',
  code: SORT_CODE,
  python: {
    functionName: 'can_attend_meetings',
    code: `def can_attend_meetings(intervals: list[list[int]]) -> bool:
    meetings = sorted(intervals)
    for i in range(1, len(meetings)):
        if meetings[i][0] < meetings[i - 1][1]:
            return False
    return True`,
    lines: [1, 2, 3, 4, 5, 8],
    vars: { meetings: 'sorted' },
    watch: ['i', 'meetings[i - 1]', 'meetings[i]'],
    iterationColumns: ['i', 'meetings[i]'],
  },
  watch: ['i', 'sorted[i - 1]', 'sorted[i]'],
  iterationColumns: ['i', 'sorted[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = (v.sorted as number[][] | undefined) ?? (v.intervals as number[][]);
    const i = v.i as number | undefined;
    const n = sorted.length;
    const testing = ctx.line === lineOf(SORT_CODE, 'if (sorted[i][0]') && ctx.kind === 'test';
    const t = timeline('sorted-timeline', v.sorted ? 'meetings sorted by start' : 'meetings', sorted, {
      state: (k) => (i !== undefined && (k === i || k === i - 1) && i < n ? (testing ? (ctx.cond ? 'mismatch' : 'match') : 'active') : i !== undefined && k < i - 1 ? 'done' : 'compare'),
      tags: [['i', i !== undefined && i < n ? i : undefined, 'blue']],
    });
    let message: Visual['message'];
    if (testing) message = ctx.cond ? { text: `[${sorted[i!]}] starts before [${sorted[i! - 1]}] ends`, tone: 'danger' } : { text: `[${sorted[i!]}] starts after [${sorted[i! - 1]}] ends`, tone: 'info' };
    return visual(ctx, [t], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const meetingRooms = defineProblem({
  id: 'meeting-rooms',
  title: 'Meeting Rooms',
  difficulty: 'Easy',
  category: 'Intervals',
  url: 'https://neetcode.io/problems/meeting-schedule',
  description:
    'You are given an array of meeting times [start, end]. Return true if one person can attend all of them, with no two overlapping. ' +
    'A meeting that ends at time t does not overlap one that starts at t.',
  solutions: [bruteForce, sortByStart],
});
