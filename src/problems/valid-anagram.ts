import type { ArrayVisual, CellState, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem, occurrenceIds } from '../engine/runner';

/*
 * Valid Anagram (NeetCode 150 · Arrays & Hashing)
 * Two solutions: sorting, and a Map that counts letters.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['racecar', 'carrace'], expected: true },
  { name: 'Example 2', args: ['jar', 'jam'], expected: false },
  { name: 'Different lengths', args: ['abc', 'ab'], expected: false },
];

const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));
const upTo = (n: number, state: CellState): [number, CellState][] => Array.from({ length: Math.max(n, 0) }, (_, k) => [k, state]);
const all = (n: number, state: CellState) => cells(upTo(n, state));

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${ctx.returned}`, tone: ctx.returned ? 'success' : 'info' };
}

function lengthMessage(ctx: StepContext): Visual['message'] {
  const s = ctx.vars.s as string;
  const t = ctx.vars.t as string;
  if (ctx.line === 2 || ctx.line === 3) {
    const differ = s.length !== t.length;
    return { text: `Lengths: ${s.length} vs ${t.length}`, tone: differ ? 'danger' : 'info' };
  }
  return undefined;
}

// ════════════════════════════ Solution 1: Sorting ════════════════════════════
const sorting: SolutionSource = {
  name: 'Sorting',
  approach:
    'Two strings are anagrams when they hold the same letters. Sorting puts the letters in a fixed order, ' +
    'so two anagrams become the same list. First check the lengths. Then sort the letters of both strings ' +
    'and compare them one by one.',
  complexity: { time: 'O(n log n)', space: 'O(n) for the sorted letters' },
  functionName: 'isAnagram',
  code: `function isAnagram(s, t) {
    if (s.length !== t.length) {
        return false;
    }
    const a = s.split('').sort();
    const b = t.split('').sort();
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
            return false;
        }
    }
    return true;
}`,
  python: {
    functionName: 'is_anagram',
    code: `def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    a = sorted(s)
    b = sorted(t)
    for i in range(len(a)):
        if a[i] != b[i]:
            return False
    return True`,
    lines: [1, 2, 3, 5, 6, 7, 8, 9, 12],
    watch: ['a[i]', 'b[i]', 'a[i] == b[i]'],
    iterationColumns: ['i', 'a[i]', 'b[i]', 'a[i] == b[i]'],
  },
  watch: ['a[i]', 'b[i]', 'a[i] === b[i]'],
  iterationColumns: ['i', 'a[i]', 'b[i]', 'a[i] === b[i]'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const t = ctx.vars.t as string;
    // Before sorting, draw the letters of s and t. After, draw a and b in the same place,
    // so the letters slide into sorted order.
    const left = (ctx.vars.a as string[] | undefined) ?? s.split('');
    const right = (ctx.vars.b as string[] | undefined) ?? t.split('');
    const sArr: ArrayVisual = { id: 's', label: ctx.vars.a ? 'a (sorted s)' : 's', values: left, ids: occurrenceIds(left) };
    const tArr: ArrayVisual = { id: 't', label: ctx.vars.b ? 'b (sorted t)' : 't', values: right, ids: occurrenceIds(right) };
    let message = lengthMessage(ctx);

    if (ctx.line === 5) {
      sArr.cells = all(left.length, 'active');
      message = { text: 'Sorting s…', tone: 'info' };
    }
    if (ctx.line === 6) {
      tArr.cells = all(right.length, 'active');
      message = { text: 'Sorting t…', tone: 'info' };
    }
    const i = ctx.vars.i as number | undefined;
    if (i !== undefined) {
      const pointer = [{ name: 'i', index: i, color: 'blue' as const }];
      sArr.pointers = pointer;
      tArr.pointers = pointer;
      const list = upTo(i, 'done');
      if (ctx.kind === 'test' || ctx.line === 9) {
        const differ = left[i] !== right[i];
        list.push([i, differ ? 'mismatch' : 'compare']);
        sArr.lifted = [i];
        tArr.lifted = [i];
        if (differ) message = { text: `Mismatch: "${left[i]}" vs "${right[i]}"`, tone: 'danger' };
      }
      sArr.cells = cells(list);
      tArr.cells = cells(list);
    }
    if (ctx.done) {
      if (ctx.returned) {
        sArr.cells = all(left.length, 'match');
        tArr.cells = all(right.length, 'match');
      }
      message = returnedMessage(ctx);
    }
    return message ? { arrays: [sArr, tArr], message } : { arrays: [sArr, tArr] };
  },
};

// ════════════════════════════ Solution 2: Hash map ════════════════════════════
const hashMap: SolutionSource = {
  name: 'Hash map',
  approach:
    'Count the letters of s in a Map: letter → how many times it appears. ' +
    'Then go through t and use up one count for each letter. If t needs a letter that has no count left, ' +
    'the strings are not anagrams. The lengths are equal, so if every letter of t finds a count, all counts end at 0.',
  complexity: { time: 'O(n)', space: 'O(1): at most 26 letters in the Map' },
  functionName: 'isAnagram',
  code: `function isAnagram(s, t) {
    if (s.length !== t.length) {
        return false;
    }
    const count = new Map();
    for (const c of s) {
        count.set(c, (count.get(c) ?? 0) + 1);
    }
    for (const c of t) {
        const left = count.get(c) ?? 0;
        if (left === 0) {
            return false;
        }
        count.set(c, left - 1);
    }
    return true;
}`,
  python: {
    functionName: 'is_anagram',
    approach:
      'Count the letters of s in a dict: letter → how many times it appears. ' +
      'Then go through t and use up one count for each letter. If t needs a letter that has no count left, ' +
      'the strings are not anagrams. The lengths are equal, so if every letter of t finds a count, all counts end at 0.',
    complexity: { time: 'O(n)', space: 'O(1): at most 26 letters in the dict' },
    code: `def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    count = {}
    for c in s:
        count[c] = count.get(c, 0) + 1
    for c in t:
        left = count.get(c, 0)
        if left == 0:
            return False
        count[c] = left - 1
    return True`,
    lines: [1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 14, 16],
    watch: ['c', 'count.get(c)', 'left', 'count'],
    iterationColumns: ['c', 'count.get(c)'],
  },
  watch: ['c', 'count.get(c)', 'left', 'count'],
  iterationColumns: ['c', 'count.get(c)'],
  cases: CASES,
  visualize(ctx) {
    const s = (ctx.vars.s as string).split('');
    const t = (ctx.vars.t as string).split('');
    const count = ctx.vars.count as Map<Value, Value> | undefined;
    const c = ctx.vars.c as string | undefined;
    const sArr: ArrayVisual = { id: 's', label: 's', values: s };
    const tArr: ArrayVisual = { id: 't', label: 't', values: t };
    let message = lengthMessage(ctx);

    // for...of has no index variable. The loop's pass number is the index of c.
    const pass = ctx.loop?.index;
    if (ctx.loop?.line === 6 && pass !== undefined) {
      sArr.pointers = [{ name: 'c', index: pass, color: 'blue' }];
      sArr.cells = cells([...upTo(pass, 'done'), [pass, 'active']]);
      sArr.lifted = [pass];
    } else if (count) {
      sArr.cells = all(s.length, 'done');
    }
    if (ctx.loop?.line === 9 && pass !== undefined) {
      sArr.cells = all(s.length, 'done');
      const bad = ctx.line === 12 || (ctx.kind === 'test' && ctx.cond);
      tArr.pointers = [{ name: 'c', index: pass, color: 'blue' }];
      tArr.cells = cells([...upTo(pass, 'done'), [pass, bad ? 'mismatch' : 'active']]);
      tArr.lifted = [pass];
      if (bad) message = { text: `No "${c}" left for t`, tone: 'danger' };
    }

    const arrays = [sArr, tArr];
    if (count) {
      const keys = [...count.keys()] as string[];
      const countArr: ArrayVisual = {
        id: 'count',
        label: 'count (letter → times)',
        values: [...count.values()],
        ids: keys,
        indexLabels: keys,
      };
      const k = c === undefined ? -1 : keys.indexOf(c);
      if (k >= 0) {
        const bad = ctx.line === 12 || (ctx.kind === 'test' && ctx.cond);
        countArr.cells = cells([[k, bad ? 'mismatch' : 'compare']]);
        countArr.lifted = [k];
      }
      arrays.push(countArr);
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const validAnagram = defineProblem({
  id: 'valid-anagram',
  title: 'Valid Anagram',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/is-anagram',
  description:
    'Given two strings s and t, return true if the two strings are anagrams of each other, otherwise return false. ' +
    'An anagram is a string that contains the exact same characters as another string, but the order of the characters can be different. ' +
    's and t consist of lowercase English letters.',
  solutions: [sorting, hashMap],
});
