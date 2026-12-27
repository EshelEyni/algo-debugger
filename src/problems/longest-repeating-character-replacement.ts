import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mapArray, mark, pointer, range, visual } from './draw';

/*
 * Longest Repeating Character Replacement (NeetCode 150 · Sliding Window)
 * A window can become one letter if (window length - count of its most common letter) <= k. Two solutions:
 * - One letter at a time: for each letter c, slide a window that holds at most k letters other than c (O(26 · n))
 * - Most frequent count:  one window, with letter counts in a Map and maxf = the highest count seen (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['XYYX', 2], expected: 4 },
  { name: 'Example 2', args: ['AAABABB', 1], expected: 5 },
];

/** s, with the window l..r and its pointers. */
function windowArray(s: string, l: number | undefined, r: number | undefined) {
  const a = array('s', s.split(''));
  pointer(a, 'l', l, 'blue');
  pointer(a, 'r', r, 'orange');
  if (l !== undefined && r !== undefined && r < s.length) mark(a, [...range(0, l, 'done'), ...range(l, r + 1, 'active')]);
  return a;
}

/** The letters set. Letters already tried are done, and c points at the one being kept now. */
function lettersArray(letters: Set<Value> | undefined, c: string | undefined, finished: boolean) {
  if (!letters) return undefined;
  const values = [...letters];
  const a = { ...array('letters', values), ids: values.map(String), set: true };
  if (finished) return mark(a, range(0, values.length, 'done'));
  const at = c === undefined ? -1 : values.indexOf(c);
  if (at < 0) return a;
  pointer(a, 'c', at, 'purple');
  mark(a, [...range(0, at, 'done'), [at, 'active']]);
  return lift(a, at);
}

// ════════════════════════════ Solution 1: One letter at a time ════════════════════════════
const perLetter: SolutionSource = {
  name: 'One letter at a time',
  approach:
    'Pick a letter c to keep. Every other letter in the window must be replaced, so the window may hold at most k of them. ' +
    'Slide a window: grow it on the right, count letters that are not c, and shrink from the left while there are more than k. ' +
    'Do this for every letter in s and keep the longest window.',
  complexity: { time: 'O(m · n) for m distinct letters', space: 'O(m)' },
  functionName: 'characterReplacement',
  code: `function characterReplacement(s, k) {
    let best = 0;
    const letters = new Set(s);
    for (const c of letters) {
        let l = 0;
        let other = 0;
        for (let r = 0; r < s.length; r++) {
            if (s[r] !== c) {
                other++;
            }
            while (other > k) {
                if (s[l] !== c) {
                    other--;
                }
                l++;
            }
            best = Math.max(best, r - l + 1);
        }
    }
    return best;
}`,
  python: {
    functionName: 'character_replacement',
    code: `def character_replacement(s: str, k: int) -> int:
    best = 0
    letters = set(s)
    for c in letters:
        l = 0
        other = 0
        for r in range(len(s)):
            if s[r] != c:
                other += 1
            while other > k:
                if s[l] != c:
                    other -= 1
                l += 1
            best = max(best, r - l + 1)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 17, 20],
    watch: ['c', 'other', 'r - l + 1', 'best'],
    iterationColumns: ['c', 'best'],
  },
  watch: ['c', 'other', 'r - l + 1', 'best'],
  iterationColumns: ['c', 'best'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const c = ctx.vars.c as string | undefined;
    const inner = ctx.line >= 7 && ctx.line <= 17;
    const l = inner ? (ctx.vars.l as number | undefined) : undefined;
    const r = inner ? (ctx.vars.r as number | undefined) : undefined;
    const a = windowArray(s, l, r);
    let message: Visual['message'];
    if (c !== undefined && l !== undefined && r !== undefined && r < s.length) {
      // Inside the window, letters other than c are the ones to replace.
      mark(a, s.split('').flatMap((ch, k) => (k >= l && k <= r && ch !== c ? [[k, 'compare'] as const] : [])));
      lift(a, r);
      if (ctx.line === 11 && ctx.kind === 'loop' && ctx.cond) {
        message = { text: `${ctx.vars.other} letters to replace > k = ${ctx.vars.k}: shrink`, tone: 'warning' };
      }
      if (ctx.line === 17) message = { text: `Keep "${c}": window length ${r - l + 1}`, tone: 'info' };
    }
    // letters is on top: the outer loop walks through it, and the inner loop walks through s.
    // The last check of the outer loop finds no more letters, so every letter is done.
    const finished = ctx.done || ctx.line === 20 || (ctx.line === 4 && c === undefined);
    return visual(ctx, [lettersArray(ctx.vars.letters as Set<Value> | undefined, c, finished), a], message);
  },
};

// ════════════════════════════ Solution 2: Most frequent count ════════════════════════════
const maxFrequency: SolutionSource = {
  name: 'Most frequent count',
  approach:
    'One window for all letters. count holds the letters in the window, and maxf is the highest count seen. ' +
    'The window needs (length - maxf) replacements. If that is more than k, move l right by one. ' +
    'maxf is never lowered: a smaller maxf could never give a longer answer, so a stale value is safe.',
  complexity: { time: 'O(n)', space: 'O(m) for m distinct letters' },
  functionName: 'characterReplacement',
  code: `function characterReplacement(s, k) {
    const count = new Map();
    let l = 0;
    let maxf = 0;
    let best = 0;
    for (let r = 0; r < s.length; r++) {
        count.set(s[r], (count.get(s[r]) || 0) + 1);
        maxf = Math.max(maxf, count.get(s[r]));
        while (r - l + 1 - maxf > k) {
            count.set(s[l], count.get(s[l]) - 1);
            l++;
        }
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
  python: {
    functionName: 'character_replacement',
    approach:
      'One window for all letters. count holds the letters in the window, and maxf is the highest count seen. ' +
      'The window needs (length - maxf) replacements. If that is more than k, move l right by one. ' +
      'maxf is never lowered: a smaller maxf could never give a longer answer, so a stale value is safe. ' +
      'defaultdict(int) starts every new letter at 0, so count[c] += 1 always works.',
    code: `from collections import defaultdict


def character_replacement(s: str, k: int) -> int:
    count = defaultdict(int)
    l = 0
    maxf = 0
    best = 0
    for r, c in enumerate(s):
        count[c] += 1
        maxf = max(maxf, count[c])
        while r - l + 1 - maxf > k:
            count[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15],
    watch: ['count', 'maxf', 'r - l + 1 - maxf', 'best'],
    iterationColumns: ['r', 'c', 'maxf', 'best'],
  },
  watch: ['count', 'maxf', 'r - l + 1 - maxf', 'best'],
  iterationColumns: ['r', 's[r]', 'maxf', 'best'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const a = windowArray(s, l, r);
    if (r !== undefined) lift(a, r);
    const count = ctx.vars.count as Map<Value, Value> | undefined;
    const m = count ? mapArray('count', count, 'count (letter → count)') : undefined;
    let message: Visual['message'];
    if (m && r !== undefined && r < s.length) {
      const k = m.indexLabels!.indexOf(s[r]);
      if (ctx.line === 7 || ctx.line === 8) mark(m, [[k, 'compare']]);
      // The letter that leaves the window is red in s, and so is its count.
      if (ctx.line === 10 && l !== undefined) {
        mark(a, [[l, 'mismatch']]);
        lift(a, l);
        mark(m, [[m.indexLabels!.indexOf(s[l]), 'mismatch']]);
      }
      if (ctx.line === 9 && ctx.kind === 'loop' && l !== undefined) {
        const need = r - l + 1 - (ctx.vars.maxf as number);
        message = ctx.cond
          ? { text: `${need} replacements > k: shrink`, tone: 'warning' }
          : { text: `${need} replacement${need === 1 ? '' : 's'} ≤ k: OK`, tone: 'info' };
      }
    }
    return visual(ctx, [a, m], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const longestRepeatingCharacterReplacement = defineProblem({
  id: 'longest-repeating-character-replacement',
  title: 'Longest Repeating Character Replacement',
  difficulty: 'Medium',
  category: 'Sliding Window',
  url: 'https://neetcode.io/problems/longest-repeating-substring-with-replacement',
  description:
    'You are given a string s of uppercase English letters and an integer k. You may choose up to k characters of the string ' +
    'and replace them with any other uppercase English letter. After at most k replacements, return the length of the ' +
    'longest substring which contains only one distinct character.',
  solutions: [perLetter, maxFrequency],
});
