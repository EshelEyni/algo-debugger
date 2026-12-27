import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { LETTERS, array, lift, mark, pointer, range, visual } from './draw';

/*
 * Permutation in String (NeetCode 150 · Sliding Window)
 * Is some window of s2, as long as s1, made of exactly the letters of s1? Two solutions:
 * - Sort each window:   compare the sorted window with sorted s1 (O(n · m log m))
 * - Sliding counts:     keep letter counts of the window; slide by adding one letter and removing one (O(26 · n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['abc', 'lecabee'], expected: true },
  { name: 'Example 2', args: ['abc', 'lecaabee'], expected: false },
];

function s2Array(s2: string, from: number | undefined, len: number, state: 'active' | 'match' | 'mismatch' = 'active') {
  const a = array('s2', s2.split(''));
  if (from !== undefined && from >= 0 && from + len <= s2.length) {
    mark(a, range(from, from + len, state));
  }
  return a;
}

/**
 * The last window the run checked: the permutation it found, or the last window of s2.
 * Once the function returns, i and r are gone, so the end of the run finds its window here.
 */
function lastWindow(s1: string, s2: string, found: boolean): number {
  const sorted = (s: string) => s.split('').sort().join('');
  const last = s2.length - s1.length;
  if (found) for (let k = 0; k < last; k++) if (sorted(s2.slice(k, k + s1.length)) === sorted(s1)) return k;
  return last;
}

// ════════════════════════════ Solution 1: Sort each window ════════════════════════════
const sortWindows: SolutionSource = {
  name: 'Sort each window',
  approach:
    'Two strings are permutations of each other when their sorted letters are equal. ' +
    'Sort s1 once. Then take every window of s2 with the same length, sort it, and compare.',
  complexity: { time: 'O(n · m log m) for m = s1.length', space: 'O(m)' },
  functionName: 'checkInclusion',
  code: `function checkInclusion(s1, s2) {
    const target = s1.split('').sort().join('');
    for (let i = 0; i + s1.length <= s2.length; i++) {
        const sub = s2.slice(i, i + s1.length);
        if (sub.split('').sort().join('') === target) {
            return true;
        }
    }
    return false;
}`,
  python: {
    functionName: 'check_inclusion',
    approach:
      'Two strings are permutations of each other when their sorted letters are equal. ' +
      'Sort s1 once. Then take every window of s2 with the same length, sort it, and compare. ' +
      'sorted() turns a string into a sorted list of its letters, and == compares two lists item by item.',
    complexity: { time: 'O(n · m log m) for m = len(s1)', space: 'O(m)' },
    code: `def check_inclusion(s1: str, s2: str) -> bool:
    target = sorted(s1)
    for i in range(len(s2) - len(s1) + 1):
        sub = s2[i:i + len(s1)]
        if sorted(sub) == target:
            return True
    return False`,
    lines: [1, 2, 3, 4, 5, 6, 9],
    // The drawing expects the sorted letters as one string.
    convert: (v) => (v.target ? { ...v, target: (v.target as string[]).join('') } : v),
    watch: ['target', 'sub', 'sorted(sub)'],
    iterationColumns: ['i', 'sub'],
  },
  watch: ['target', 'sub', "sub.split('').sort().join('')"],
  iterationColumns: ['i', 'sub'],
  cases: CASES,
  visualize(ctx) {
    const s1 = ctx.vars.s1 as string;
    const s2 = ctx.vars.s2 as string;
    const i = ctx.vars.i as number | undefined;
    const sub = ctx.vars.sub as string | undefined;
    const test = ctx.line === 5 && ctx.kind === 'test';
    // The window stays in place when the loop is over.
    const over = ctx.done || ctx.line === 9 || (i !== undefined && i + s1.length > s2.length);
    const from = over ? lastWindow(s1, s2, ctx.returned === true) : i;
    const a = s2Array(s2, from, s1.length, test ? (ctx.cond ? 'match' : 'mismatch') : 'active');
    if (i !== undefined && i + s1.length <= s2.length) pointer(a, 'i', i, 'blue');
    let message: Visual['message'];
    if (test && sub !== undefined) {
      const sorted = sub.split('').sort().join('');
      message = { text: `"${sub}" sorted is "${sorted}"${ctx.cond ? ' = ' : ' ≠ '}"${ctx.vars.target}"`, tone: ctx.cond ? 'success' : 'info' };
    }
    return visual(ctx, [array('s1', s1.split('')), a], message);
  },
};

// ════════════════════════════ Solution 2: Sliding counts ════════════════════════════
const slidingCounts: SolutionSource = {
  name: 'Sliding counts',
  approach:
    'need counts the letters of s1 (a to z). have counts the letters of the current window of s2. ' +
    'Start with the first window. To slide right by one, add the new letter on the right and remove the letter that falls off the left. ' +
    'If the two count arrays are ever equal, the window is a permutation of s1.',
  complexity: { time: 'O(26 · n)', space: 'O(1) (always 26 counts)' },
  functionName: 'checkInclusion',
  code: `function checkInclusion(s1, s2) {
    if (s1.length > s2.length) {
        return false;
    }
    const need = new Array(26).fill(0);
    const have = new Array(26).fill(0);
    for (let i = 0; i < s1.length; i++) {
        need[s1.charCodeAt(i) - 97]++;
        have[s2.charCodeAt(i) - 97]++;
    }
    if (need.join() === have.join()) {
        return true;
    }
    for (let r = s1.length; r < s2.length; r++) {
        have[s2.charCodeAt(r) - 97]++;
        have[s2.charCodeAt(r - s1.length) - 97]--;
        if (need.join() === have.join()) {
            return true;
        }
    }
    return false;
}`,
  python: {
    functionName: 'check_inclusion',
    approach:
      'need counts the letters of s1 (a to z). have counts the letters of the current window of s2. ' +
      'Start with the first window. To slide right by one, add the new letter on the right and remove the letter that falls off the left. ' +
      'If the two lists of counts are ever equal, the window is a permutation of s1. ' +
      'ord() gives the number of a letter, so ord(c) - ord("a") is its place from 0 to 25.',
    code: `def check_inclusion(s1: str, s2: str) -> bool:
    if len(s1) > len(s2):
        return False
    need = [0] * 26
    have = [0] * 26
    for i in range(len(s1)):
        need[ord(s1[i]) - ord("a")] += 1
        have[ord(s2[i]) - ord("a")] += 1
    if need == have:
        return True
    for r in range(len(s1), len(s2)):
        have[ord(s2[r]) - ord("a")] += 1
        have[ord(s2[r - len(s1)]) - ord("a")] -= 1
        if need == have:
            return True
    return False`,
    lines: [1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 14, 15, 16, 17, 18, 21],
    watch: ['s2[r]', 's2[r - len(s1)]', 'need == have'],
    iterationColumns: ['r', 's2[r]', 's2[r - len(s1)]'],
  },
  watch: ['s2[r]', 's2[r - s1.length]', 'need.join() === have.join()'],
  iterationColumns: ['r', 's2[r]', 's2[r - s1.length]'],
  cases: CASES,
  visualize(ctx) {
    const s1 = ctx.vars.s1 as string;
    const s2 = ctx.vars.s2 as string;
    const r = ctx.vars.r as number | undefined;
    const i = ctx.vars.i as number | undefined;
    const n = s1.length;
    // The window is s2[r - n + 1 .. r] once r exists. Before that it is the first n letters (being counted).
    let from: number | undefined;
    // It stays in place when the loop is over.
    if (ctx.done || ctx.line === 21) from = lastWindow(s1, s2, ctx.returned === true);
    else if (r !== undefined) from = ctx.line >= 16 ? r - n + 1 : r - n;
    else if (i !== undefined || ctx.line >= 11) from = 0;
    const test = ctx.kind === 'test' && (ctx.line === 11 || ctx.line === 17);
    const a = s2Array(s2, from, n, test ? (ctx.cond ? 'match' : 'mismatch') : 'active');
    const s1a = array('s1', s1.split(''));
    if (i !== undefined && ctx.loop?.line === 7 && i < n) {
      pointer(s1a, 'i', i, 'blue');
      pointer(a, 'i', i, 'blue');
      lift(s1a, i);
      lift(a, i);
    }
    if (r !== undefined && r < s2.length && (ctx.line === 15 || ctx.line === 16)) {
      pointer(a, 'r', r, 'orange');
      if (ctx.line === 15) lift(a, r);
      if (ctx.line === 16) {
        mark(a, [[r - n, 'mismatch']]);
        lift(a, r - n);
      }
    }
    const need = ctx.vars.need as number[] | undefined;
    const have = ctx.vars.have as number[] | undefined;
    const counts = (id: string, values: number[] | undefined) => {
      if (!values) return undefined;
      const c = { ...array(id, values), indexLabels: LETTERS };
      mark(c, values.flatMap((v, k) => (v === 0 && !(need?.[k] || have?.[k]) ? [[k, 'dim'] as const] : [])));
      if (test && need && have) mark(c, values.flatMap((_, k) => (need[k] !== have[k] ? [[k, 'mismatch'] as const] : [])));
      return c;
    };
    const h = counts('have', have);
    // The letter that leaves the window is red in s2, and so is its count.
    if (h && r !== undefined && ctx.line === 16) mark(h, [[LETTERS.indexOf(s2[r - n]), 'mismatch']]);
    let message: Visual['message'];
    if (test) message = ctx.cond ? { text: 'Counts match: found a permutation', tone: 'success' } : { text: 'Counts differ', tone: 'info' };
    return visual(ctx, [s1a, a, counts('need', need), h], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const permutationInString = defineProblem({
  id: 'permutation-in-string',
  title: 'Permutation in String',
  difficulty: 'Medium',
  category: 'Sliding Window',
  url: 'https://neetcode.io/problems/permutation-string',
  description:
    'You are given two strings s1 and s2. Return true if s2 contains a permutation of s1, or false otherwise. ' +
    'That means if a permutation of s1 exists as a substring of s2, then return true. Both strings contain only lowercase letters.',
  solutions: [sortWindows, slidingCounts],
});
