import type { StepContext, SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpTable, lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Longest Palindromic Substring (NeetCode 150 · 1-D Dynamic Programming)
 * s[i..j] is a palindrome when its ends match and the inside s[i+1..j-1] is a palindrome too.
 *
 * Two solutions:
 * - DP table:            pal[i][j] says if s[i..j] is a palindrome; fill i from the end so the inside is ready (O(n²) space)
 * - Expand around center: every palindrome grows out from a center (a letter or a gap); grow each one (O(1) space)
 *
 * The two can find different answers of the same length, so each solution lists its own.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

/** The string's letters, with i and j (or l and r) and the piece between them. */
export function letters(s: string, a: number | undefined, b: number | undefined, names: [string, string], state: 'compare' | 'match' | 'mismatch' = 'compare') {
  const row = array('s-letters', s.split(''), 's');
  if (a !== undefined && b !== undefined) {
    mark(row, range(Math.max(a, 0), Math.min(b + 1, s.length), 'active'));
    mark(row, [[a, state], [b, state]]);
    lift(row, a, b);
  }
  pointer(row, names[0], a, 'blue');
  pointer(row, names[1], b, 'orange');
  return row;
}

/** The palindrome table: ✓ for a palindrome, blank cells below the diagonal (j < i) are never used. */
export function palTable(ctx: StepContext, code: string) {
  const v = ctx.vars;
  const dp = v.dp as boolean[][] | undefined;
  if (!dp) return undefined;
  const i = v.i as number | undefined;
  const j = v.j as number | undefined;
  const n = dp.length;
  const testing = ctx.line === lineOf(code, 'if (s[i] === s[j]');
  const inner: [number, number][] = testing && j! - i! >= 3 ? [[i! + 1, j! - 1]] : [];
  return dpTable('pal-table', dp as Value[][], 'dp[i][j]: is s[i..j] a palindrome? (row i, column j)', {
    at: [i !== undefined && i >= 0 ? i : undefined, j !== undefined && j < n ? j : undefined],
    atName: 'i,j',
    reads: inner,
    show: (x) => (x ? '✓' : ''),
    dim: (r, c) => c < r,
    good: (_r, _c, x) => x === true,
  });
}

/** The message for the palindrome test at line `if (s[i] === s[j] ...`. */
export function palMessage(ctx: StepContext): Visual['message'] {
  const v = ctx.vars;
  const s = v.s as string;
  const i = v.i as number;
  const j = v.j as number;
  if (s[i] !== s[j]) return { text: `s[${i}] = ${s[i]} and s[${j}] = ${s[j]} differ: not a palindrome`, tone: 'info' };
  if (j - i < 3) return { text: `The ends match and the piece is short: "${s.slice(i, j + 1)}" is a palindrome`, tone: 'success' };
  return ctx.cond
    ? { text: `The ends match and the inside ${i + 1}..${j - 1} is a palindrome: "${s.slice(i, j + 1)}" is one too`, tone: 'success' }
    : { text: `The ends match, but the inside ${i + 1}..${j - 1} is not a palindrome`, tone: 'info' };
}

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function longestPalindrome(s) {
    const n = s.length;
    const dp = Array.from({ length: n }, () => new Array(n).fill(false));
    let start = 0;
    let len = 1;
    for (let i = n - 1; i >= 0; i--) {
        for (let j = i; j < n; j++) {
            if (s[i] === s[j] && (j - i < 3 || dp[i + 1][j - 1])) {
                dp[i][j] = true;
                if (j - i + 1 > len) {
                    start = i;
                    len = j - i + 1;
                }
            }
        }
    }
    return s.slice(start, start + len);
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][j] is true when s[i..j] is a palindrome. That holds when s[i] === s[j] and the inside s[i+1..j-1] is a palindrome. ' +
    'Pieces of length 3 or less only need the ends to match. The inside starts one row lower, so fill rows from i = n - 1 up to 0. ' +
    'Keep the longest palindrome found.',
  complexity: { time: 'O(n²)', space: 'O(n²)' },
  functionName: 'longestPalindrome',
  code: TABLE_CODE,
  python: {
    functionName: 'longest_palindrome',
    approach:
      'dp[i][j] is True when s[i..j] is a palindrome. That holds when s[i] == s[j] and the inside s[i+1..j-1] is a palindrome. ' +
      'Pieces of length 3 or less only need the ends to match. The inside starts one row lower, so fill rows from i = n - 1 up to 0. ' +
      'Keep the longest palindrome found. Build the table with a comprehension: [[False] * n] * n would repeat one and the same row.',
    code: `def longest_palindrome(s: str) -> str:
    n = len(s)
    dp = [[False] * n for _ in range(n)]
    start = 0
    length = 1
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i < 3 or dp[i + 1][j - 1]):
                dp[i][j] = True
                if j - i + 1 > length:
                    start = i
                    length = j - i + 1
    return s[start:start + length]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 17],
    vars: { length: 'len' },
    watch: ['i', 'j', 's[i:j + 1]', 'start', 'length'],
    iterationColumns: ['i', 'start', 'length'],
  },
  watch: ['i', 'j', 's.slice(i, j + 1)', 'start', 'len'],
  iterationColumns: ['i', 'start', 'len'],
  cases: [
    { name: 'Example 1', args: ['ababd'], expected: 'bab' },
    { name: 'Example 2', args: ['abbc'], expected: 'bb' },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    const n = s.length;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const ok = i !== undefined && j !== undefined && i >= 0 && j < n;
    let message: Visual['message'];
    if (ok && ctx.line === lineOf(TABLE_CODE, 'if (s[i] === s[j]') && ctx.kind === 'test') message = palMessage(ctx);
    if (ctx.line === lineOf(TABLE_CODE, 'start = i')) message = { text: `"${s.slice(i!, j! + 1)}" is the longest so far`, tone: 'success' };
    const row = letters(s, ok ? i : undefined, ok ? j : undefined, ['i', 'j']);
    const best = array('best-letters', s.split(''), 'the longest so far');
    if (v.start !== undefined) mark(best, [...range(0, n, 'dim'), ...range(v.start as number, (v.start as number) + (v.len as number), 'match')]);
    return visual(ctx, [row, palTable(ctx, TABLE_CODE), best], message);
  },
};

// ════════════════════════════ Solution 2: Expand around center ════════════════════════════
const EXPAND_CODE = `function longestPalindrome(s) {
    let start = 0;
    let len = 0;
    for (let c = 0; c < 2 * s.length - 1; c++) {
        let l = Math.floor(c / 2);
        let r = l + (c % 2);
        while (l >= 0 && r < s.length && s[l] === s[r]) {
            l--;
            r++;
        }
        if (r - l - 1 > len) {
            start = l + 1;
            len = r - l - 1;
        }
    }
    return s.slice(start, start + len);
}`;

/** Draws one center's expansion: the palindrome l+1..r-1 found so far, and l, r about to be compared. */
export function expandView(ctx: StepContext) {
  const v = ctx.vars;
  const s = v.s as string;
  const l = v.l as number | undefined;
  const r = v.r as number | undefined;
  const row = array('s-letters', s.split(''), v.c === undefined ? 's' : `s (center ${v.c}: ${(v.c as number) % 2 === 0 ? `the letter ${(v.c as number) / 2}` : `the gap after ${((v.c as number) - 1) / 2}`})`);
  if (l !== undefined && r !== undefined) {
    mark(row, range(l + 1, r, 'match'));
    const inRange = l >= 0 && r < s.length;
    if (inRange) {
      const same = s[l] === s[r];
      mark(row, [[l, same ? 'compare' : 'mismatch'], [r, same ? 'compare' : 'mismatch']]);
      lift(row, l, r);
    }
  }
  pointer(row, 'l', l, 'blue');
  pointer(row, 'r', r, 'orange');
  return row;
}

const expand: SolutionSource = {
  name: 'Expand around center',
  approach:
    'Every palindrome has a center: a letter (odd length) or the gap between two letters (even length). There are 2n - 1 centers. ' +
    'For center c, start l and r at it and step outward while s[l] === s[r]. When they stop, s[l+1..r-1] is the longest palindrome ' +
    'at that center. Keep the longest one.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'longestPalindrome',
  code: EXPAND_CODE,
  python: {
    functionName: 'longest_palindrome',
    approach:
      'Every palindrome has a center: a letter (odd length) or the gap between two letters (even length). There are 2n - 1 centers. ' +
      'For center c, start l and r at it and step outward while s[l] == s[r]. When they stop, s[l + 1:r] is the longest palindrome ' +
      'at that center. Keep the longest one. Check l >= 0 yourself: in Python, s[-1] is the last letter and not an error.',
    code: `def longest_palindrome(s: str) -> str:
    start = 0
    length = 0
    for c in range(2 * len(s) - 1):
        l = c // 2
        r = l + c % 2
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        if r - l - 1 > length:
            start = l + 1
            length = r - l - 1
    return s[start:start + length]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 16],
    vars: { length: 'len' },
    watch: ['c', 'l', 'r', 'start', 'length'],
    iterationColumns: ['c', 'start', 'length'],
  },
  watch: ['c', 'l', 'r', 'start', 'len'],
  iterationColumns: ['c', 'start', 'len'],
  cases: [
    { name: 'Example 1', args: ['ababd'], expected: 'aba' },
    { name: 'Example 2', args: ['abbc'], expected: 'bb' },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    let message: Visual['message'];
    if (ctx.line === lineOf(EXPAND_CODE, 'while (l >= 0') && ctx.kind === 'loop') {
      const l = v.l as number;
      const r = v.r as number;
      message = ctx.cond
        ? { text: `s[${l}] = s[${r}] = ${s[l]}: the palindrome grows`, tone: 'success' }
        : { text: l < 0 || r >= s.length ? 'Reached the end of s: stop' : `s[${l}] = ${s[l]} and s[${r}] = ${s[r]} differ: stop`, tone: 'info' };
    }
    if (ctx.line === lineOf(EXPAND_CODE, 'start = l + 1')) message = { text: `"${s.slice((v.l as number) + 1, v.r as number)}" is the longest so far`, tone: 'success' };
    const best = array('best-letters', s.split(''), 'the longest so far');
    if (v.start !== undefined) mark(best, [...range(0, s.length, 'dim'), ...range(v.start as number, (v.start as number) + (v.len as number), 'match')]);
    return visual(ctx, [expandView(ctx), best], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const longestPalindromicSubstring = defineProblem({
  id: 'longest-palindromic-substring',
  title: 'Longest Palindromic Substring',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/longest-palindromic-substring',
  description:
    'You are given a string s. Return the longest substring of s that is a palindrome (reads the same forward and backward). ' +
    'If there are several, return any of them.',
  solutions: [table, expand],
});
