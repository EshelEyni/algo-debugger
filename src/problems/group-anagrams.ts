import type { ArrayVisual, CellState, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';

/*
 * Group Anagrams (NeetCode 150 · Arrays & Hashing)
 * Two solutions. Both put words in a Map of groups, keyed by something all anagrams share:
 * - Sorting:     the word's letters in sorted order ("cat" → "act")
 * - Count array: how many times each letter a..z appears ("cat" → "1,0,1,0,…,1,…")
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 *
 * Any group order is a correct answer. A Map keeps keys in the order they were added,
 * so both solutions return the groups in the order their first word appears.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [['act', 'pots', 'tops', 'cat', 'stop', 'hat']],
    expected: [['act', 'cat'], ['pots', 'tops', 'stop'], ['hat']],
  },
  { name: 'Example 2', args: [['x']], expected: [['x']] },
  { name: 'Example 3', args: [['']], expected: [['']] },
];

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));
const upTo = (n: number, state: CellState): [number, CellState][] => Array.from({ length: Math.max(n, 0) }, (_, k) => [k, state]);

function returnedMessage(ctx: StepContext): Visual['message'] {
  const n = Array.isArray(ctx.returned) ? ctx.returned.length : 0;
  return { text: `Returned ${n} group${n === 1 ? '' : 's'}`, tone: 'success' };
}

/** The words list, with a pointer on the current word. The outer loop is the only top-level loop. */
function wordsVisual(ctx: StepContext): ArrayVisual {
  const strs = ctx.vars.strs as string[];
  const arr: ArrayVisual = { id: 'strs', label: 'strs', values: strs };
  const index = ctx.iteration !== undefined ? ctx.iteration - 1 : ctx.vars.groups && !ctx.done ? strs.length : undefined;
  if (index !== undefined) {
    arr.pointers = [{ name: 's', index, color: 'blue' }];
    const list = upTo(Math.min(index, strs.length), 'done');
    if (index < strs.length) list.push([index, 'active']);
    arr.cells = cells(list);
    if (index < strs.length) arr.lifted = [index];
  }
  return arr;
}

/** One array per group in the Map, side by side. `label` turns a key into the group's label. */
function groupsVisual(ctx: StepContext, label: (key: string) => string): ArrayVisual[] {
  const groups = ctx.vars.groups as Map<Value, Value> | undefined;
  if (!groups) return [];
  return [...groups].map(([k, words], g) => ({ id: `group-${g}`, label: label(k as string), values: words as string[], inline: true }));
}

/** Highlights the group of the current key, and the word that was just added to it. */
function markGroup(rows: ArrayVisual[], ctx: StepContext, pushLine: number, label: (key: string) => string): Visual['message'] {
  const key = ctx.vars.key as string | undefined;
  if (key === undefined) return undefined;
  const row = rows.find((r) => r.label === label(key));
  if (!row) return ctx.kind === 'test' ? { text: 'New key: start a new group', tone: 'info' } : undefined;
  if (ctx.kind === 'test') {
    row.cells = cells(upTo(row.values.length, 'match'));
    return { text: 'Key found: same group', tone: 'success' };
  }
  if (ctx.line === pushLine) row.cells = cells(upTo(row.values.length, 'compare'));
  return undefined;
}

// ════════════════════════════ Solution 1: Sorting ════════════════════════════
const sortingLabel = (key: string) => `groups["${key}"]`;

const sorting: SolutionSource = {
  name: 'Sorting',
  approach:
    'Anagrams have the same letters, so sorting their letters gives the same string: "cat" and "act" both become "act". ' +
    'Use that sorted string as a key in a Map. Each key holds the list of words that sort to it.',
  complexity: { time: 'O(m · n log n) for m words of length n', space: 'O(m · n)' },
  functionName: 'groupAnagrams',
  code: `function groupAnagrams(strs) {
    const groups = new Map();
    for (const s of strs) {
        const key = s.split('').sort().join('');
        if (!groups.has(key)) {
            groups.set(key, []);
        }
        groups.get(key).push(s);
    }
    return [...groups.values()];
}`,
  python: {
    functionName: 'group_anagrams',
    approach:
      'Anagrams have the same letters, so sorting their letters gives the same string: "cat" and "act" both become "act". ' +
      'Use that sorted string as a key in a dict. Each key holds the list of words that sort to it. ' +
      'defaultdict(list) makes an empty list the first time a key is used, so there is no need to check for it.',
    code: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for s in strs:
        key = "".join(sorted(s))
        groups[key].append(s)
    return list(groups.values())`,
    lines: [1, 1, 1, 2, 3, 4, 8, 10],
    watch: ['s', 'key', 'key in groups', 'groups.get(key)'],
    iterationColumns: ['s', 'key', 'len(groups)'],
  },
  watch: ['s', 'key', 'groups.has(key)', 'groups.get(key)'],
  iterationColumns: ['s', 'key', 'groups.size'],
  cases: CASES,
  visualize(ctx) {
    const rows = groupsVisual(ctx, sortingLabel);
    let message = markGroup(rows, ctx, 8, sortingLabel);
    if (ctx.line === 4 && ctx.vars.s !== undefined) message = { text: `Sort the letters of "${ctx.vars.s}"`, tone: 'info' };
    if (ctx.done) message = returnedMessage(ctx);
    const arrays = [wordsVisual(ctx), ...rows];
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════ Solution 2: Count array ════════════════════════════
/** "1,0,1,…" → "a1 c1 t1": the same key, written short for the row label. In Python the key is a tuple of the counts. */
const countLabel = (key: string | number[]) =>
  `groups[${
    String(key)
      .split(',')
      .map((n, i) => (n === '0' ? '' : `${LETTERS[i]}${n}`))
      .filter(Boolean)
      .join(' ') || 'empty'
  }]`;

const countArray: SolutionSource = {
  name: 'Count array',
  approach:
    'Anagrams have the same letter counts. Count each letter of a word in an array of 26 numbers (a to z). ' +
    'Join the counts into a string, like "1,0,1,…", and use it as the Map key. ' +
    'Counting is O(n) per word, so this avoids sorting.',
  complexity: { time: 'O(m · n) for m words of length n', space: 'O(m · n)' },
  functionName: 'groupAnagrams',
  code: `function groupAnagrams(strs) {
    const groups = new Map();
    for (const s of strs) {
        const count = new Array(26).fill(0);
        for (const c of s) {
            count[c.charCodeAt(0) - 97]++;
        }
        const key = count.join(',');
        if (!groups.has(key)) {
            groups.set(key, []);
        }
        groups.get(key).push(s);
    }
    return [...groups.values()];
}`,
  python: {
    functionName: 'group_anagrams',
    approach:
      'Anagrams have the same letter counts. Count each letter of a word in a list of 26 numbers (a to z). ' +
      'A list cannot be a dict key, because it can change. A tuple can, so turn the counts into a tuple. ' +
      'Counting is O(n) per word, so this avoids sorting.',
    code: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for s in strs:
        count = [0] * 26
        for c in s:
            count[ord(c) - ord("a")] += 1
        key = tuple(count)
        groups[key].append(s)
    return list(groups.values())`,
    lines: [1, 1, 1, 2, 3, 4, 5, 6, 8, 12, 14],
    watch: ['c', 'count[ord(c) - ord("a")]', 'key', 'groups.get(key)'],
    iterationColumns: ['s', 'len(groups)'],
  },
  watch: ['c', 'count[c.charCodeAt(0) - 97]', 'key', 'groups.get(key)'],
  iterationColumns: ['s', 'groups.size'],
  cases: CASES,
  visualize(ctx) {
    const arrays: ArrayVisual[] = [wordsVisual(ctx)];
    const count = ctx.vars.count as number[] | undefined;
    const s = ctx.vars.s as string | undefined;
    if (s !== undefined && count) {
      // The letters of the current word, with a pointer on c during the inner loop.
      const letters = s.split('');
      const word: ArrayVisual = { id: 'letters', label: `letters of s`, values: letters };
      const pass = ctx.loop?.line === 5 ? ctx.loop.index : undefined;
      if (pass !== undefined) {
        word.pointers = [{ name: 'c', index: pass, color: 'orange' }];
        word.cells = cells([...upTo(pass, 'done'), [pass, 'active']]);
      } else if (ctx.vars.key !== undefined || (ctx.kind === 'loop' && ctx.cond === false)) {
        word.cells = cells(upTo(letters.length, 'done'));
      }
      arrays.push(word);
      const countArr: ArrayVisual = { id: 'count', label: 'count', values: count, indexLabels: LETTERS };
      const list: [number, CellState][] = count.flatMap((n, k): [number, CellState][] => (n === 0 ? [[k, 'dim']] : []));
      const c = ctx.vars.c as string | undefined;
      if (pass !== undefined && c !== undefined) {
        const k = c.charCodeAt(0) - 97;
        list.push([k, 'compare']);
        countArr.lifted = [k];
      }
      countArr.cells = cells(list);
      arrays.push(countArr);
    }
    const rows = groupsVisual(ctx, countLabel);
    let message = markGroup(rows, ctx, 12, countLabel);
    if (ctx.line === 8) message = { text: 'Join the counts into a key', tone: 'info' };
    if (ctx.done) message = returnedMessage(ctx);
    arrays.push(...rows);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const groupAnagrams = defineProblem({
  id: 'group-anagrams',
  title: 'Group Anagrams',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/anagram-groups',
  description:
    'Given an array of strings strs, group all anagrams together into sublists. You may return the output in any order. ' +
    'An anagram is a string that contains the exact same characters as another string, but the order of the characters can be different. ' +
    'strs[i] is made up of lowercase English letters.',
  solutions: [sorting, countArray],
});
