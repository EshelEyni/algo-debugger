import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mapArray, mark, pointer, range, visual } from './draw';

/*
 * Partition Labels (NeetCode 150 · Greedy)
 * Cut s into as many pieces as possible, so each letter appears in one piece only.
 * A piece that contains a letter must reach that letter's last position.
 *
 * Two solutions:
 * - Search each time: grow each piece with s.lastIndexOf for every letter in it (O(n²))
 * - Last index map:   find every letter's last position once, then one pass (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['xyxxyzbzbbisl'], expected: [5, 5, 1, 1, 1] },
  { name: 'Example 2', args: ['abcabc'], expected: [6] },
];

/** The letters, with the finished pieces faded, the current piece start..end, and i. */
function letters(s: string, start: number, end: number | undefined, i: number | undefined) {
  const a = array('s-letters', s.split(''), 's');
  if (s.length >= 10) a.compact = true;
  mark(a, range(0, start, 'done'));
  if (end !== undefined) mark(a, range(start, end + 1, 'compare'));
  const inI = i !== undefined && i < s.length && (end === undefined || i <= end + 1);
  if (inI) {
    mark(a, [[i, 'active']]);
    lift(a, i);
  }
  pointer(a, 'start', start < s.length ? start : undefined, 'green');
  pointer(a, 'end', end, 'orange');
  pointer(a, 'i', inI ? i : undefined, 'blue');
  return a;
}

// ════════════════════════════ Solution 1: Search each time ════════════════════════════
const SEARCH_CODE = `function partitionLabels(s) {
    const sizes = [];
    let start = 0;
    while (start < s.length) {
        let end = s.lastIndexOf(s[start]);
        for (let i = start; i <= end; i++) {
            end = Math.max(end, s.lastIndexOf(s[i]));
        }
        sizes.push(end - start + 1);
        start = end + 1;
    }
    return sizes;
}`;

const search: SolutionSource = {
  name: 'Search each time',
  approach:
    'A piece starts at start and must reach the last position of s[start]. Walk i through the piece: every letter in it must also ' +
    'end inside, so push end out to that letter\'s last position. When i passes end, the piece is closed. lastIndexOf scans s, so this is O(n²).',
  complexity: { time: 'O(n²)', space: 'O(1) besides the output' },
  functionName: 'partitionLabels',
  code: SEARCH_CODE,
  python: {
    functionName: 'partition_labels',
    approach:
      'A piece starts at start and must reach the last position of s[start]. Walk i through the piece: every letter in it must also ' +
      'end inside, so push end out to that letter\'s last position. When i passes end, the piece is closed. ' +
      's.rfind(c) gives the last position of c. It scans s, so this is O(n²). ' +
      'The inner loop is a while, because range() would fix the end before the loop starts.',
    code: `def partition_labels(s: str) -> list[int]:
    sizes = []
    start = 0
    while start < len(s):
        i = start
        end = s.rfind(s[start])
        while i <= end:
            end = max(end, s.rfind(s[i]))
            i += 1
        sizes.append(end - start + 1)
        start = end + 1
    return sizes`,
    lines: [1, 2, 3, 4, 5, 5, 6, 7, 6, 9, 10, 12],
    watch: ['start', 'i', 'end', 'sizes'],
    iterationColumns: ['start', 'end', 'sizes'],
  },
  watch: ['start', 'i', 'end', 'sizes'],
  iterationColumns: ['start', 'end', 'sizes'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    let message: Visual['message'];
    if (ctx.line === lineOf(SEARCH_CODE, 'end = Math.max')) {
      const last = s.lastIndexOf(s[v.i as number]);
      message = last > (v.end as number) ? { text: `"${s[v.i as number]}" appears again at ${last}: the piece must reach it`, tone: 'warning' } : { text: `"${s[v.i as number]}" ends at ${last}, inside the piece`, tone: 'info' };
    }
    if (ctx.line === lineOf(SEARCH_CODE, 'sizes.push')) message = { text: `No letter in ${v.start}..${v.end} appears later: cut here`, tone: 'success' };
    return visual(ctx, [letters(s, v.start as number, v.end as number | undefined, v.i as number | undefined), v.sizes ? array('sizes', v.sizes as Value[]) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Last index map ════════════════════════════
const MAP_CODE = `function partitionLabels(s) {
    const last = new Map();
    for (let i = 0; i < s.length; i++) {
        last.set(s[i], i);
    }
    const sizes = [];
    let start = 0;
    let end = 0;
    for (let i = 0; i < s.length; i++) {
        end = Math.max(end, last.get(s[i]));
        if (i === end) {
            sizes.push(end - start + 1);
            start = i + 1;
        }
    }
    return sizes;
}`;

const lastMap: SolutionSource = {
  name: 'Last index map',
  approach:
    'First record each letter\'s last position. Then walk i through s. end is the farthest last position of any letter in the current piece. ' +
    'When i reaches end, no letter of the piece appears later: cut there and start a new piece.',
  complexity: { time: 'O(n)', space: 'O(1) (at most 26 letters)' },
  functionName: 'partitionLabels',
  code: MAP_CODE,
  python: {
    functionName: 'partition_labels',
    approach:
      'First record each letter\'s last position. The dict comprehension writes every index, so the last one stays. ' +
      'Then walk i through s. end is the farthest last position of any letter in the current piece. ' +
      'When i reaches end, no letter of the piece appears later: cut there and start a new piece.',
    code: `def partition_labels(s: str) -> list[int]:
    last = {c: i for i, c in enumerate(s)}
    sizes = []
    start = 0
    end = 0
    for i, c in enumerate(s):
        end = max(end, last[c])
        if i == end:
            sizes.append(end - start + 1)
            start = i + 1
    return sizes`,
    lines: [1, 2, 6, 7, 8, 9, 10, 11, 12, 13, 16],
    watch: ['i', 'c', 'start', 'end', 'sizes'],
    iterationColumns: ['i', 'end', 'sizes'],
  },
  watch: ['i', 'start', 'end', 'sizes'],
  iterationColumns: ['i', 'end', 'sizes'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    const counting = v.sizes === undefined;
    const last = (v.last as Map<Value, Value> | undefined) ?? new Map<Value, Value>();
    const m = { ...mapArray('last-values', last, 'last (last position of each letter)'), compact: true };
    const i = v.i as number | undefined;
    if (i !== undefined && i < s.length) {
      const k = [...last.keys()].indexOf(s[i]);
      if (k >= 0) {
        mark(m, [[k, 'active']]);
        lift(m, k);
      }
    }
    let message: Visual['message'];
    if (ctx.line === lineOf(MAP_CODE, 'if (i === end)') && ctx.kind === 'test' && ctx.cond) message = { text: `No letter in ${v.start}..${v.end} appears later: cut here`, tone: 'success' };
    const row = counting ? letters(s, 0, undefined, i) : letters(s, v.start as number, v.end as number, i);
    return visual(ctx, [row, m, v.sizes ? array('sizes', v.sizes as Value[]) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const partitionLabels = defineProblem({
  id: 'partition-labels',
  title: 'Partition Labels',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/partition-labels',
  description:
    'You are given a string s. Split it into as many pieces as possible, so that each letter appears in at most one piece. ' +
    'Return the sizes of the pieces, in order.',
  solutions: [search, lastMap],
});
