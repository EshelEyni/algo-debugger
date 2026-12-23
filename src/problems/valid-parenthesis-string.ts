import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Valid Parenthesis String (NeetCode 150 · Greedy)
 * "*" can be "(", ")" or nothing. Track how many "(" may still be open after each letter.
 *
 * Two solutions:
 * - Set of open counts: every open count some choice of the stars can give (O(n²))
 * - Greedy range:       those counts always form a range lo..hi, so keep just its ends (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['((**)'], expected: true },
  { name: 'Example 2', args: ['(((*)'], expected: false },
  { name: 'Stars close', args: ['(*))'], expected: true },
];

/** The letters, with the ones already read faded and the current one lifted. */
function letters(s: string, k: number | undefined) {
  const a = array('s-letters', s.split(''), 's');
  if (k !== undefined) {
    mark(a, [...range(0, k, 'done'), [k, 'active']]);
    lift(a, k);
    pointer(a, 'ch', k, 'blue');
  }
  return a;
}

// ════════════════════════════ Solution 1: Set of open counts ════════════════════════════
const SET_CODE = `function checkValidString(s) {
    let opens = new Set([0]);
    for (const ch of s) {
        const next = new Set();
        for (const k of opens) {
            if (ch === '(') {
                next.add(k + 1);
            } else if (ch === ')') {
                if (k > 0) {
                    next.add(k - 1);
                }
            } else {
                next.add(k + 1);
                next.add(k);
                if (k > 0) {
                    next.add(k - 1);
                }
            }
        }
        opens = next;
    }
    return opens.has(0);
}`;

/** Open counts 0..n as cells; the counts in the set are green. */
function countsRow(id: string, label: string, n: number, set: Set<number> | undefined, hot?: number) {
  const a = array(id, Array.from({ length: n + 1 }, (_, k) => k), label);
  if (set) mark(a, Array.from({ length: n + 1 }, (_, k) => [k, set.has(k) ? 'match' : 'dim'] as [number, 'match' | 'dim']));
  if (hot !== undefined) {
    mark(a, [[hot, 'active']]);
    lift(a, hot);
  }
  return a;
}

const setOfCounts: SolutionSource = {
  name: 'Set of open counts',
  approach:
    'opens holds every possible number of "(" still open, over all choices for the stars so far. It starts as {0}. ' +
    '"(" adds 1 to each count. ")" takes 1 off, dropping counts that would go below 0. "*" may do either, or nothing. ' +
    'At the end, the string is valid if 0 open is possible.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'checkValidString',
  code: SET_CODE,
  python: {
    functionName: 'check_valid_string',
    code: `def check_valid_string(s: str) -> bool:
    opens = {0}
    for ch in s:
        new_opens = set()
        for k in opens:
            if ch == "(":
                new_opens.add(k + 1)
            elif ch == ")":
                if k > 0:
                    new_opens.add(k - 1)
            else:
                new_opens.add(k + 1)
                new_opens.add(k)
                if k > 0:
                    new_opens.add(k - 1)
        opens = new_opens
    return 0 in opens`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 20, 22],
    vars: { new_opens: 'next' },
    watch: ['ch', 'k', 'opens', 'new_opens'],
    iterationColumns: ['ch', 'opens'],
  },
  watch: ['ch', 'k', 'opens', 'next'],
  iterationColumns: ['ch', 'opens'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    const at = ctx.loop?.line === lineOf(SET_CODE, 'for (const ch') ? ctx.loop.index : undefined;
    const opens = v.opens as Set<number>;
    const next = v.next as Set<number> | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(SET_CODE, 'if (k > 0)') && ctx.kind === 'test' && !ctx.cond) message = { text: 'Closing with 0 open would go below 0: drop this count', tone: 'warning' };
    if (ctx.line === lineOf(SET_CODE, 'return opens.has(0)')) message = opens.has(0) ? { text: '0 open is possible: valid', tone: 'success' } : { text: '0 open is not possible: not valid', tone: 'danger' };
    return visual(ctx, [letters(s, at), countsRow('opens-counts', 'opens (green: possible open counts)', s.length, opens, v.k as number | undefined), next ? countsRow('next-counts', 'next (after this letter)', s.length, next) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Greedy range ════════════════════════════
const RANGE_CODE = `function checkValidString(s) {
    let lo = 0;
    let hi = 0;
    for (const ch of s) {
        if (ch === '(') {
            lo++;
            hi++;
        } else if (ch === ')') {
            lo--;
            hi--;
        } else {
            lo--;
            hi++;
        }
        if (hi < 0) {
            return false;
        }
        if (lo < 0) {
            lo = 0;
        }
    }
    return lo === 0;
}`;

const greedyRange: SolutionSource = {
  name: 'Greedy range',
  approach:
    'The possible open counts always form a range lo..hi. "(" moves both up; ")" moves both down; "*" widens the range by one each way. ' +
    'If even hi drops below 0, too many ")" came: invalid. lo cannot go below 0 (a star would not close then), so clamp it. ' +
    'At the end, valid if lo is 0.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'checkValidString',
  code: RANGE_CODE,
  python: {
    functionName: 'check_valid_string',
    code: `def check_valid_string(s: str) -> bool:
    lo = 0
    hi = 0
    for ch in s:
        if ch == "(":
            lo += 1
            hi += 1
        elif ch == ")":
            lo -= 1
            hi -= 1
        else:
            lo -= 1
            hi += 1
        if hi < 0:
            return False
        if lo < 0:
            lo = 0
    return lo == 0`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 18, 19, 22],
    watch: ['ch', 'lo', 'hi'],
    iterationColumns: ['ch', 'lo', 'hi'],
  },
  watch: ['ch', 'lo', 'hi'],
  iterationColumns: ['ch', 'lo', 'hi'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    const n = s.length;
    const at = ctx.loop?.line === lineOf(RANGE_CODE, 'for (const ch') ? ctx.loop.index : undefined;
    const lo = v.lo as number;
    const hi = v.hi as number;
    const a = array('open-counts', Array.from({ length: n + 1 }, (_, k) => k), 'possible open counts (green: lo..hi)');
    mark(a, Array.from({ length: n + 1 }, (_, k) => [k, k >= lo && k <= hi ? 'match' : 'dim'] as [number, 'match' | 'dim']));
    pointer(a, 'lo', lo >= -1 ? lo : undefined, 'blue');
    pointer(a, 'hi', hi >= -1 ? hi : undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === lineOf(RANGE_CODE, 'if (hi < 0)') && ctx.kind === 'test' && ctx.cond) message = { text: 'Even with every star as "(", too many ")" came', tone: 'danger' };
    if (ctx.line === lineOf(RANGE_CODE, 'lo = 0;', 2)) message = { text: 'lo went below 0: a star there would be nothing instead', tone: 'info' };
    return visual(ctx, [letters(s, at), a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const validParenthesisString = defineProblem({
  id: 'valid-parenthesis-string',
  title: 'Valid Parenthesis String',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/valid-parenthesis-string',
  description:
    'You are given a string s of "(", ")" and "*". Return true if it is valid: every "(" is closed by a later ")", and every ")" closes ' +
    'an earlier "(". Each "*" can act as "(", as ")", or as an empty string.',
  solutions: [setOfCounts, greedyRange],
});
