import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';
import { timeline } from './intervals';

/*
 * Meeting Rooms II (NeetCode 150 · Intervals)
 * The fewest rooms so that no two meetings in the same room overlap. That is the most meetings running at one moment.
 *
 * Two solutions:
 * - Room list:      sorted by start, put each meeting in any room that is free, or open a new one (O(n²))
 * - Starts and ends: sweep the sorted start times and end times; a start opens a room unless a meeting has ended (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[0, 40], [5, 10], [15, 20]]], expected: 2 },
  { name: 'Example 2', args: [[[4, 9]]], expected: 1 },
  { name: 'Three at once', args: [[[1, 5], [2, 6], [3, 7], [6, 8]]], expected: 3 },
];

// ════════════════════════════ Solution 1: Room list ════════════════════════════
const ROOMS_CODE = `function minMeetingRooms(intervals) {
    const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
    const rooms = [];
    for (const [start, end] of sorted) {
        let free = -1;
        for (let r = 0; r < rooms.length; r++) {
            if (rooms[r] <= start) {
                free = r;
                break;
            }
        }
        if (free === -1) {
            rooms.push(end);
        } else {
            rooms[free] = end;
        }
    }
    return rooms.length;
}`;

const roomList: SolutionSource = {
  name: 'Room list',
  approach:
    'Sort the meetings by start. rooms[r] is the time room r becomes free. For each meeting, look for a room that is free by its start. ' +
    'If there is one, the meeting takes it. If not, open a new room. The answer is the number of rooms opened.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'minMeetingRooms',
  code: ROOMS_CODE,
  python: {
    functionName: 'min_meeting_rooms',
    approach:
      'Sort the meetings by start. rooms[r] is the time room r becomes free. For each meeting, look for a room that is free by its start. ' +
      'If there is one, the meeting takes it. If not, open a new room. The answer is the number of rooms opened. ' +
      'The else belongs to the for loop. It runs only when the loop ends without a break, so when no room was free.',
    code: `def min_meeting_rooms(intervals: list[list[int]]) -> int:
    meetings = sorted(intervals)
    rooms = []
    for start, end in meetings:
        for r, free_at in enumerate(rooms):
            if free_at <= start:
                rooms[r] = end
                break
        else:
            rooms.append(end)
    return len(rooms)`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 14, 13, 18],
    vars: { meetings: 'sorted' },
    watch: ['start', 'end', 'r', 'rooms'],
    iterationColumns: ['start', 'end', 'rooms'],
  },
  watch: ['start', 'end', 'r', 'rooms'],
  iterationColumns: ['start', 'end', 'rooms'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = (v.sorted as number[][] | undefined) ?? (v.intervals as number[][]);
    const k = ctx.loop?.line === lineOf(ROOMS_CODE, 'for (const [start, end]') ? ctx.loop.index : undefined;
    const t = timeline('sorted-timeline', v.sorted ? 'meetings sorted by start' : 'meetings', sorted, {
      state: (i) => (i === k ? 'active' : k !== undefined && i < k ? 'done' : 'compare'),
      tags: [['now', k, 'blue']],
    });
    const rooms = v.rooms as number[] | undefined;
    let roomsRow;
    let message: Visual['message'];
    if (rooms) {
      roomsRow = array('rooms', rooms, 'rooms (the time each room becomes free)');
      const r = v.r as number | undefined;
      if (ctx.line === lineOf(ROOMS_CODE, 'if (rooms[r] <= start)') && ctx.kind === 'test') {
        mark(roomsRow, [[r!, ctx.cond ? 'match' : 'mismatch']]);
        lift(roomsRow, r);
        message = ctx.cond ? { text: `Room ${r} is free at ${rooms[r!]}, before ${v.start}`, tone: 'success' } : { text: `Room ${r} is busy until ${rooms[r!]}`, tone: 'info' };
      }
      pointer(roomsRow, 'r', r !== undefined && r < rooms.length ? r : undefined, 'orange');
      if (ctx.line === lineOf(ROOMS_CODE, 'rooms.push(end)')) message = { text: `No room is free at ${v.start}: open room ${rooms.length}`, tone: 'warning' };
    }
    return visual(ctx, [t, roomsRow], message);
  },
};

// ════════════════════════════ Solution 2: Starts and ends ════════════════════════════
const SWEEP_CODE = `function minMeetingRooms(intervals) {
    const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
    const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
    let rooms = 0;
    let most = 0;
    let e = 0;
    for (let s = 0; s < starts.length; s++) {
        while (ends[e] <= starts[s]) {
            rooms--;
            e++;
        }
        rooms++;
        most = Math.max(most, rooms);
    }
    return most;
}`;

const startsAndEnds: SolutionSource = {
  name: 'Starts and ends',
  approach:
    'Only the times matter, not which meeting is which. Sort the start times and the end times. Walk through the starts. ' +
    'Before a meeting starts, every meeting that has ended by then frees its room. Then the new meeting takes a room. ' +
    'The most rooms in use at once is the answer.',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'minMeetingRooms',
  code: SWEEP_CODE,
  python: {
    functionName: 'min_meeting_rooms',
    code: `def min_meeting_rooms(intervals: list[list[int]]) -> int:
    starts = sorted(start for start, _ in intervals)
    ends = sorted(end for _, end in intervals)
    rooms = 0
    most = 0
    e = 0
    for s in range(len(starts)):
        while ends[e] <= starts[s]:
            rooms -= 1
            e += 1
        rooms += 1
        most = max(most, rooms)
    return most`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 15],
    watch: ['starts[s]', 'ends[e]', 'rooms', 'most'],
    iterationColumns: ['s', 'rooms', 'most'],
  },
  watch: ['starts[s]', 'ends[e]', 'rooms', 'most'],
  iterationColumns: ['s', 'rooms', 'most'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const starts = v.starts as number[] | undefined;
    const ends = v.ends as number[] | undefined;
    const s = v.s as number | undefined;
    const e = v.e as number | undefined;
    const t = timeline('meetings-timeline', 'meetings', v.intervals as number[][], {
      marks: [['start', s !== undefined && starts ? starts[s] : undefined, 'blue']],
    });
    const items = [t] as (ReturnType<typeof array> | typeof t | undefined)[];
    if (starts) {
      const a = array('starts', starts as Value[], 'starts (sorted)');
      if (s !== undefined && s < starts.length) {
        mark(a, [...range(0, s, 'done'), [s, 'active']]);
        lift(a, s);
      }
      pointer(a, 's', s !== undefined && s < starts.length ? s : undefined, 'blue');
      items.push(a);
    }
    if (ends) {
      const b = array('ends', ends as Value[], 'ends (sorted)');
      if (e !== undefined) mark(b, range(0, e, 'done'));
      pointer(b, 'e', e !== undefined && e < ends.length ? e : undefined, 'orange');
      items.push(b);
    }
    let message: Visual['message'];
    if (ctx.line === lineOf(SWEEP_CODE, 'rooms--')) message = { text: `A meeting ended at ${ends![e!]}, by ${starts![s!]}: its room is free`, tone: 'success' };
    if (ctx.line === lineOf(SWEEP_CODE, 'rooms++')) message = { text: `The meeting at ${starts![s!]} takes a room: ${(v.rooms as number) + 1} in use`, tone: 'info' };
    return visual(ctx, items, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const meetingRoomsIi = defineProblem({
  id: 'meeting-rooms-ii',
  title: 'Meeting Rooms II',
  difficulty: 'Medium',
  category: 'Intervals',
  url: 'https://neetcode.io/problems/meeting-schedule-ii',
  description:
    'You are given an array of meeting times [start, end]. Return the fewest conference rooms needed to hold all meetings. ' +
    'A meeting that ends at time t does not overlap one that starts at t.',
  solutions: [roomList, startsAndEnds],
});
