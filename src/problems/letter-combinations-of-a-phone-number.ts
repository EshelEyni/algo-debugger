import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Letter Combinations of a Phone Number (NeetCode 150 · Backtracking)
 * Each digit 2-9 stands for 3 or 4 letters, like on a phone keypad. Return every string made by picking one letter per digit.
 *
 * Two solutions:
 * - Grow level by level:     extend every string so far with each letter of the next digit
 * - Backtracking (a stack):  finish one string at a time, depth first
 *
 * Both build the strings in the same (alphabetical) order.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['34'], expected: ['dg', 'dh', 'di', 'eg', 'eh', 'ei', 'fg', 'fh', 'fi'] },
  { name: 'Example 2', args: [''], expected: [] },
  { name: 'Four letters', args: ['72'], expected: ['pa', 'pb', 'pc', 'qa', 'qb', 'qc', 'ra', 'rb', 'rc', 'sa', 'sb', 'sc'] },
];

const KEYS = `const keys = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };`;

/** Python's keys dict arrives as a Map. The drawing reads a plain object. */
function keysAsObject(v: Record<string, Value>): Record<string, Value> {
  return v.keys instanceof Map ? { ...v, keys: Object.fromEntries(v.keys) as Value } : v;
}

function digitsArray(v: Record<string, Value>, k: number | undefined) {
  const a = array('digits-chars', (v.digits as string).split(''), 'digits');
  const keys = v.keys as Record<string, string> | undefined;
  if (keys) a.indexLabels = (v.digits as string).split('').map((d) => keys[d] ?? '');
  if (k !== undefined) {
    mark(a, [...range(0, k, 'done'), [k, 'active']]);
    pointer(a, 'd', k, 'blue');
    lift(a, k);
  }
  return a;
}

// ════════════════════════════ Solution 1: Grow level by level ════════════════════════════
const levels: SolutionSource = {
  name: 'Grow level by level',
  approach:
    'Start with one empty string. For each digit, build a new list: every string so far, extended by each letter of the digit. ' +
    'After the last digit, every string has one letter per digit.',
  complexity: { time: 'O(n · 4ⁿ)', space: 'O(n · 4ⁿ)' },
  functionName: 'letterCombinations',
  code: `function letterCombinations(digits) {
    if (digits.length === 0) {
        return [];
    }
    ${KEYS}
    let res = [''];
    for (const d of digits) {
        const next = [];
        for (const prefix of res) {
            for (const ch of keys[d]) {
                next.push(prefix + ch);
            }
        }
        res = next;
    }
    return res;
}`,
  python: {
    functionName: 'letter_combinations',
    code: `def letter_combinations(digits: str) -> list[str]:
    if not digits:
        return []
    keys = {
        "2": "abc", "3": "def", "4": "ghi", "5": "jkl",
        "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
    }
    res = [""]
    for d in digits:
        next_res = []
        for prefix in res:
            for ch in keys[d]:
                next_res.append(prefix + ch)
        res = next_res
    return res`,
    lines: [1, 2, 3, 5, 0, 0, 0, 6, 7, 8, 9, 10, 11, 14, 16],
    vars: { next_res: 'next' },
    convert: keysAsObject,
    watch: ['d', 'prefix', 'ch'],
    iterationColumns: ['d', 'res'],
  },
  watch: ['d', 'prefix', 'ch'],
  iterationColumns: ['d', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    // The digit loop is the outer loop, so its pass number gives the digit's index.
    const k = v.d !== undefined && ctx.iteration !== undefined ? ctx.iteration - 1 : undefined;
    const res = v.res as Value[] | undefined;
    const r = res ? array('res', res) : undefined;
    if (r && v.prefix !== undefined) {
      const at = res!.indexOf(v.prefix);
      mark(r, [[at, 'active']]);
      lift(r, at);
    }
    const next = v.next as Value[] | undefined;
    const n = next ? array('next', next) : undefined;
    let message: Visual['message'];
    if (n && ctx.line === 11) message = { text: `"${v.prefix}" + "${v.ch}"`, tone: 'info' };
    if (n && next!.length && ctx.line === 10 && ctx.loop?.index !== 0) mark(n, [[next!.length - 1, 'match']]);
    return visual(ctx, [digitsArray(v, k), r, n], message);
  },
};

// ════════════════════════════ Solution 2: Backtracking (a stack) ════════════════════════════
const backtrack: SolutionSource = {
  name: 'Backtracking (a stack)',
  approach:
    'A stack holds partial strings. Pop one. If it has a letter for every digit, record it. Otherwise push it extended by each letter ' +
    'of its next digit, digits[cur.length]. Pushing the letters in reverse order pops them in alphabetical order.',
  complexity: { time: 'O(n · 4ⁿ)', space: 'O(n · 4ⁿ) for the answer' },
  functionName: 'letterCombinations',
  code: `function letterCombinations(digits) {
    if (digits.length === 0) {
        return [];
    }
    ${KEYS}
    const res = [];
    const stack = [''];
    while (stack.length > 0) {
        const cur = stack.pop();
        if (cur.length === digits.length) {
            res.push(cur);
            continue;
        }
        const letters = keys[digits[cur.length]];
        for (let i = letters.length - 1; i >= 0; i--) {
            stack.push(cur + letters[i]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'letter_combinations',
    approach:
      'A stack holds partial strings. Pop one. If it has a letter for every digit, record it. Otherwise add it to the stack once per letter ' +
      'of its next digit, digits[len(cur)], with that letter at the end. reversed(letters) adds the last letter first, ' +
      'so the strings are popped in alphabetical order.',
    code: `def letter_combinations(digits: str) -> list[str]:
    if not digits:
        return []
    keys = {
        "2": "abc", "3": "def", "4": "ghi", "5": "jkl",
        "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
    }
    res = []
    stack = [""]
    while stack:
        cur = stack.pop()
        if len(cur) == len(digits):
            res.append(cur)
            continue
        letters = keys[digits[len(cur)]]
        for ch in reversed(letters):
            stack.append(cur + ch)
    return res`,
    lines: [1, 2, 3, 5, 0, 0, 0, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 19],
    convert: keysAsObject,
    watch: ['cur', 'letters', 'ch'],
    iterationColumns: ['cur', 'len(stack)'],
  },
  watch: ['cur', 'letters', 'i'],
  iterationColumns: ['cur', 'stack.length'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const cur = v.cur as string | undefined;
    const k = cur !== undefined && cur.length < (v.digits as string).length ? cur.length : undefined;
    let message: Visual['message'];
    if (ctx.line === 11) message = { text: `"${cur}" is complete`, tone: 'success' };
    const stack = v.stack as Value[] | undefined;
    const res = v.res as Value[] | undefined;
    const r = res ? array('res', res) : undefined;
    if (r && ctx.line === 12) mark(r, [[res!.length - 1, 'match']]);
    return visual(ctx, [digitsArray(v, k), stack ? array('stack', stack, 'stack (top →)') : undefined, r], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const letterCombinationsOfAPhoneNumber = defineProblem({
  id: 'letter-combinations-of-a-phone-number',
  title: 'Letter Combinations of a Phone Number',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/combinations-of-a-phone-number',
  description:
    'You are given a string of digits from 2 to 9. Each digit maps to letters as on a phone keypad (2: abc, 3: def, …, 9: wxyz). ' +
    'Return all letter combinations the digits could stand for, in any order. For an empty string, return an empty list.',
  solutions: [levels, backtrack],
});
