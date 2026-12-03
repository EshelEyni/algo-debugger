import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Longest Substring Without Repeating Characters (NeetCode 150 · Sliding Window)
 * Two solutions:
 * - Brute force:    from each start i, grow the substring until a character repeats (O(n²))
 * - Sliding window: grow on the right; when s[r] repeats, shrink from the left until it doesn't (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['zxyzxyz'], expected: 3 },
  { name: 'Example 2', args: ['xxxx'], expected: 1 },
  { name: 'Empty string', args: [''], expected: 0 },
];

const setArray = (id: string, set: Set<Value> | undefined) => {
  if (!set) return undefined;
  const values = [...set];
  return { ...array(id, values), ids: values.map(String) };
};

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Start a substring at every index i. Grow it to the right, and keep its characters in a Set. ' +
    'Stop as soon as the next character is already in the Set. The Set size is the length of the substring. Keep the best.',
  complexity: { time: 'O(n · m) for m distinct characters', space: 'O(m)' },
  functionName: 'lengthOfLongestSubstring',
  code: `function lengthOfLongestSubstring(s) {
    let best = 0;
    for (let i = 0; i < s.length; i++) {
        const seen = new Set();
        for (let j = i; j < s.length; j++) {
            if (seen.has(s[j])) {
                break;
            }
            seen.add(s[j]);
        }
        best = Math.max(best, seen.size);
    }
    return best;
}`,
  watch: ['s[j]', 'seen', 'best'],
  iterationColumns: ['i', 'seen.size', 'best'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const a = array('s', s.split(''));
    pointer(a, 'i', i, 'blue');
    let message: Visual['message'];
    if (i !== undefined && i < s.length) {
      mark(a, [[i, 'active']]);
      if (j !== undefined && ctx.loop?.line === 5) {
        pointer(a, 'j', j, 'orange');
        mark(a, range(i, j, 'match'));
        if (j < s.length && ctx.line === 6) {
          const repeat = ctx.kind === 'test' && ctx.cond;
          mark(a, [[j, repeat ? 'mismatch' : 'compare']]);
          lift(a, j);
          if (repeat) message = { text: `"${s[j]}" repeats: stop`, tone: 'warning' };
        }
      }
    }
    return visual(ctx, [a, setArray('seen', ctx.vars.seen as Set<Value> | undefined)], message);
  },
};

// ════════════════════════════ Solution 2: Sliding window ════════════════════════════
const slidingWindow: SolutionSource = {
  name: 'Sliding window',
  approach:
    'The window s[l..r] never has a repeated character, and charSet holds its characters. ' +
    'Each step adds s[r]. If s[r] is already in the window, first drop characters from the left (l++) until it is gone. ' +
    'Each character enters and leaves the window at most once, so the whole run is O(n).',
  complexity: { time: 'O(n)', space: 'O(m) for m distinct characters' },
  functionName: 'lengthOfLongestSubstring',
  code: `function lengthOfLongestSubstring(s) {
    const charSet = new Set();
    let l = 0;
    let best = 0;
    for (let r = 0; r < s.length; r++) {
        while (charSet.has(s[r])) {
            charSet.delete(s[l]);
            l++;
        }
        charSet.add(s[r]);
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
  watch: ['s[r]', 'charSet', 'r - l + 1', 'best'],
  iterationColumns: ['r', 's[r]', 'l', 'best'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const a = array('s', s.split(''));
    pointer(a, 'l', l, 'blue');
    pointer(a, 'r', r, 'orange');
    let message: Visual['message'];
    if (l !== undefined && r !== undefined && r < s.length) {
      mark(a, [...range(0, l, 'done'), ...range(l, r, 'match')]);
      const repeat = ctx.line === 6 && ctx.kind === 'loop' && ctx.cond;
      mark(a, [[r, repeat ? 'mismatch' : 'compare']]);
      lift(a, r);
      if (repeat) message = { text: `"${s[r]}" is already in the window: shrink`, tone: 'warning' };
      if (ctx.line === 7) {
        mark(a, [[l, 'mismatch']]);
        lift(a, l);
      }
    }
    return visual(ctx, [a, setArray('charSet', ctx.vars.charSet as Set<Value> | undefined)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const longestSubstringWithoutRepeatingCharacters = defineProblem({
  id: 'longest-substring-without-repeating-characters',
  title: 'Longest Substring Without Repeating Characters',
  difficulty: 'Medium',
  category: 'Sliding Window',
  url: 'https://neetcode.io/problems/longest-substring-without-duplicates',
  description:
    'Given a string s, find the length of the longest substring without duplicate characters. ' +
    'A substring is a contiguous sequence of characters within a string.',
  solutions: [bruteForce, slidingWindow],
});
