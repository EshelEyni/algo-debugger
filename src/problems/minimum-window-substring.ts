import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mapArray, mark, pointer, range, visual } from './draw';

/*
 * Minimum Window Substring (NeetCode 150 · Sliding Window)
 * Find the shortest window of s that holds every character of t (with repeats). Two solutions:
 * - Brute force:    from each start i, grow until the window covers t (O(n²))
 * - Sliding window: grow on the right until it covers t, then shrink from the left while it still does (O(n + m))
 *
 * Both track `formed`: how many distinct characters of t have reached their needed count.
 * The window covers t when formed === need.size.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['OUZODYXAZV', 'XYZ'], expected: 'YXAZ' },
  { name: 'Example 2', args: ['xyz', 'xyz'], expected: 'xyz' },
  { name: 'Example 3', args: ['x', 'xy'], expected: '' },
];

/** s with the window from..to (inclusive), and t's characters marked. */
function sArray(s: string, need: Map<Value, Value> | undefined, from: number | undefined, to: number | undefined, names: [string, string]) {
  const a = array('s', s.split(''));
  if (need) mark(a, s.split('').flatMap((c, k) => (need.has(c) ? [] : [[k, 'dim'] as const])));
  pointer(a, names[0], from, 'blue');
  pointer(a, names[1], to, 'orange');
  if (from !== undefined && to !== undefined && to < s.length) {
    mark(a, range(from, to + 1, 'active'));
    lift(a, to);
  }
  return a;
}

/** t, with a pointer at the character being counted into need. */
function tArray(ctx: StepContext) {
  const t = ctx.vars.t as string;
  const a = array('t', t.split(''));
  if (ctx.line === 4 && ctx.loop?.line === 3) {
    pointer(a, 'c', ctx.loop.index, 'blue');
    lift(a, ctx.loop.index);
  }
  return a;
}

/** need and have as Maps. In have, only the characters of t get a color: green ones have reached their needed count. */
function countArrays(ctx: StepContext) {
  const need = ctx.vars.need as Map<Value, Value> | undefined;
  const have = ctx.vars.have as Map<Value, Value> | undefined;
  const n = need ? mapArray('need', need, 'need (char → count)') : undefined;
  const h = have ? mapArray('have', have, 'have (char → count)') : undefined;
  if (need && have && h) {
    mark(h, [...have].flatMap(([c, count], k) => {
      const wanted = need.get(c) as number | undefined;
      return wanted === undefined ? [] : [[k, (count as number) >= wanted ? 'match' : 'compare'] as const];
    }));
  }
  return [n, h];
}

function coverMessage(ctx: { vars: Record<string, Value> }): Visual['message'] {
  const need = ctx.vars.need as Map<Value, Value>;
  return { text: `formed ${ctx.vars.formed} of ${need.size}: the window covers t`, tone: 'success' };
}

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Count the characters of t in need. For every start i, grow a window to the right, counting its characters in have. ' +
    'When a character reaches the count t needs, formed goes up by one. Once formed equals the number of distinct characters of t, ' +
    'the window covers t: keep it if it is the shortest so far, and move to the next start.',
  complexity: { time: 'O(n²)', space: 'O(m) for m distinct characters' },
  functionName: 'minWindow',
  code: `function minWindow(s, t) {
    const need = new Map();
    for (const c of t) {
        need.set(c, (need.get(c) || 0) + 1);
    }
    let res = '';
    for (let i = 0; i < s.length; i++) {
        const have = new Map();
        let formed = 0;
        for (let j = i; j < s.length; j++) {
            const c = s[j];
            have.set(c, (have.get(c) || 0) + 1);
            if (have.get(c) === need.get(c)) {
                formed++;
            }
            if (formed === need.size) {
                if (res === '' || j - i + 1 < res.length) {
                    res = s.slice(i, j + 1);
                }
                break;
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'min_window',
    approach:
      'Counter(t) counts the characters of t. For every start i, grow a window to the right, counting its characters in have. ' +
      'When a character reaches the count t needs, formed goes up by one. Once formed equals the number of distinct characters of t, ' +
      'the window covers t: keep it if it is the shortest so far, and move to the next start. ' +
      'A Counter gives 0 for a missing key, so there is no need to check for the key first.',
    code: `from collections import Counter


def min_window(s: str, t: str) -> str:
    need = Counter(t)
    res = ""
    for i in range(len(s)):
        have = Counter()
        formed = 0
        for j in range(i, len(s)):
            c = s[j]
            have[c] += 1
            if have[c] == need[c]:
                formed += 1
            if formed == len(need):
                if not res or j - i + 1 < len(res):
                    res = s[i:j + 1]
                break
    return res`,
    lines: [0, 0, 0, 1, 2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 20, 24],
    watch: ['s[j]', 'formed', 'len(need)', 'res'],
    iterationColumns: ['i', 'res'],
  },
  watch: ['s[j]', 'formed', 'need.size', 'res'],
  iterationColumns: ['i', 'res'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const need = ctx.vars.need as Map<Value, Value> | undefined;
    const i = ctx.vars.i as number | undefined;
    const inWindow = ctx.loop?.line === 10;
    const a = sArray(s, need, i, inWindow ? (ctx.vars.j as number | undefined) : undefined, ['i', 'j']);
    let message: Visual['message'];
    if (ctx.line === 16 && ctx.kind === 'test' && ctx.cond) message = coverMessage(ctx);
    if (ctx.line === 18) message = { text: `Shortest so far: "${s.slice(i!, (ctx.vars.j as number) + 1)}"`, tone: 'success' };
    const [n, h] = countArrays(ctx);
    return visual(ctx, [a, tArray(ctx), n, h], message);
  },
};

// ════════════════════════════ Solution 2: Sliding window ════════════════════════════
const slidingWindow: SolutionSource = {
  name: 'Sliding window',
  approach:
    'Grow the window on the right, counting characters in have. When formed reaches need.size, the window covers t. ' +
    'Then shrink it from the left as long as it still covers t, saving each window that is the shortest so far. ' +
    'Removing a character can drop its count below what t needs; then formed goes down and the window grows again. ' +
    'Each character enters and leaves once, so the pointers take O(n) steps.',
  complexity: { time: 'O(n + m)', space: 'O(m) for m distinct characters' },
  functionName: 'minWindow',
  code: `function minWindow(s, t) {
    const need = new Map();
    for (const c of t) {
        need.set(c, (need.get(c) || 0) + 1);
    }
    const have = new Map();
    let formed = 0;
    let l = 0;
    let res = '';
    for (let r = 0; r < s.length; r++) {
        const c = s[r];
        have.set(c, (have.get(c) || 0) + 1);
        if (have.get(c) === need.get(c)) {
            formed++;
        }
        while (formed === need.size) {
            if (res === '' || r - l + 1 < res.length) {
                res = s.slice(l, r + 1);
            }
            const out = s[l];
            have.set(out, have.get(out) - 1);
            if (need.has(out) && have.get(out) < need.get(out)) {
                formed--;
            }
            l++;
        }
    }
    return res;
}`,
  python: {
    functionName: 'min_window',
    approach:
      'Grow the window on the right, counting characters in have. When formed reaches len(need), the window covers t. ' +
      'Then shrink it from the left as long as it still covers t, saving each window that is the shortest so far. ' +
      'Removing a character can drop its count below what t needs; then formed goes down and the window grows again. ' +
      'Each character enters and leaves once, so the pointers take O(n) steps. ' +
      'A slice copies its characters, so saving many windows can add up to O(n²). Save only the start and the length to avoid that. ' +
      'A Counter gives 0 for a missing key, so a character that is not in t never needs a check of its own.',
    complexity: { time: 'O(n + m) steps, plus up to O(n²) for the slices', space: 'O(n + m) with the saved window' },
    code: `from collections import Counter


def min_window(s: str, t: str) -> str:
    need = Counter(t)
    have = Counter()
    formed = 0
    l = 0
    res = ""
    for r, c in enumerate(s):
        have[c] += 1
        if have[c] == need[c]:
            formed += 1
        while formed == len(need):
            if not res or r - l + 1 < len(res):
                res = s[l:r + 1]
            out = s[l]
            have[out] -= 1
            if have[out] < need[out]:
                formed -= 1
            l += 1
    return res`,
    lines: [0, 0, 0, 1, 2, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 20, 21, 22, 23, 25, 28],
    watch: ['c', 'formed', 'len(need)', 'res'],
    iterationColumns: ['r', 'c', 'formed', 'res'],
  },
  watch: ['s[r]', 'formed', 'need.size', 'res'],
  iterationColumns: ['r', 's[r]', 'formed', 'res'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const need = ctx.vars.need as Map<Value, Value> | undefined;
    const r = ctx.vars.r as number | undefined;
    const l = ctx.vars.l as number | undefined;
    const a = sArray(s, need, ctx.line >= 8 ? l : undefined, r, ['l', 'r']);
    let message: Visual['message'];
    if (ctx.line === 16 && ctx.kind === 'loop' && ctx.cond) message = coverMessage(ctx);
    if (ctx.line === 18 && l !== undefined && r !== undefined) message = { text: `Shortest so far: "${s.slice(l, r + 1)}"`, tone: 'success' };
    const [n, h] = countArrays(ctx);
    // The character that leaves the window is red in s, and so is its count in have.
    if (ctx.line === 21 && l !== undefined) {
      mark(a, [[l, 'mismatch']]);
      lift(a, l);
      if (h) mark(h, [[(h.indexLabels ?? []).indexOf(s[l]), 'mismatch']]);
    }
    if (ctx.line === 23) message = { text: `Lost a needed "${ctx.vars.out}": grow again`, tone: 'warning' };
    return visual(ctx, [a, tArray(ctx), n, h], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const minimumWindowSubstring = defineProblem({
  id: 'minimum-window-substring',
  title: 'Minimum Window Substring',
  difficulty: 'Hard',
  category: 'Sliding Window',
  url: 'https://neetcode.io/problems/minimum-window-with-characters',
  description:
    'Given two strings s and t, return the shortest substring of s such that every character in t, including duplicates, ' +
    'is present in the substring. If there is no such substring, return an empty string "". ' +
    'You may assume that the correct output is always unique.',
  solutions: [bruteForce, slidingWindow],
});
