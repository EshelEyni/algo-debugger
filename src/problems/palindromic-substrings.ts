import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { visual } from './draw';
import { expandView, letters, palMessage, palTable } from './longest-palindromic-substring';

/*
 * Palindromic Substrings (NeetCode 150 · 1-D Dynamic Programming)
 * Count the substrings that are palindromes. Same ideas as Longest Palindromic Substring, but count instead of keeping the longest.
 *
 * Two solutions:
 * - DP table:             dp[i][j] says if s[i..j] is a palindrome; count the true cells (O(n²) space)
 * - Expand around center: each step outward from a center that still matches is one more palindrome (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['abc'], expected: 3 },
  { name: 'Example 2', args: ['aaa'], expected: 6 },
];

// ════════════════════════════ Solution 1: DP table ════════════════════════════
const TABLE_CODE = `function countSubstrings(s) {
    const n = s.length;
    const dp = Array.from({ length: n }, () => new Array(n).fill(false));
    let count = 0;
    for (let i = n - 1; i >= 0; i--) {
        for (let j = i; j < n; j++) {
            if (s[i] === s[j] && (j - i < 3 || dp[i + 1][j - 1])) {
                dp[i][j] = true;
                count++;
            }
        }
    }
    return count;
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][j] is true when s[i..j] is a palindrome: the ends match and the inside s[i+1..j-1] is a palindrome ' +
    '(pieces of length 3 or less only need matching ends). Fill rows from i = n - 1 up, so the inside is ready. Count every true cell.',
  complexity: { time: 'O(n²)', space: 'O(n²)' },
  functionName: 'countSubstrings',
  code: TABLE_CODE,
  python: {
    functionName: 'count_substrings',
    code: `def count_substrings(s: str) -> int:
    n = len(s)
    dp = [[False] * n for _ in range(n)]
    count = 0
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i < 3 or dp[i + 1][j - 1]):
                dp[i][j] = True
                count += 1
    return count`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 13],
    watch: ['i', 'j', 's[i:j + 1]', 'count'],
    iterationColumns: ['i', 'count'],
  },
  watch: ['i', 'j', 's.slice(i, j + 1)', 'count'],
  iterationColumns: ['i', 'count'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = (v.s as string).length;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const ok = i !== undefined && j !== undefined && i >= 0 && j < n;
    let message: Visual['message'];
    if (ok && ctx.line === lineOf(TABLE_CODE, 'if (s[i] === s[j]') && ctx.kind === 'test') message = palMessage(ctx);
    return visual(ctx, [letters(v.s as string, ok ? i : undefined, ok ? j : undefined, ['i', 'j']), palTable(ctx, TABLE_CODE)], message);
  },
};

// ════════════════════════════ Solution 2: Expand around center ════════════════════════════
const EXPAND_CODE = `function countSubstrings(s) {
    let count = 0;
    for (let c = 0; c < 2 * s.length - 1; c++) {
        let l = Math.floor(c / 2);
        let r = l + (c % 2);
        while (l >= 0 && r < s.length && s[l] === s[r]) {
            count++;
            l--;
            r++;
        }
    }
    return count;
}`;

const expand: SolutionSource = {
  name: 'Expand around center',
  approach:
    'There are 2n - 1 centers: each letter and each gap. From a center, step l left and r right while s[l] === s[r]. ' +
    'Each successful step is a new palindrome s[l..r], so add 1 to the count each time.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'countSubstrings',
  code: EXPAND_CODE,
  python: {
    functionName: 'count_substrings',
    approach:
      'There are 2n - 1 centers: each letter and each gap. From a center, step l left and r right while s[l] == s[r]. ' +
      'Each successful step is a new palindrome s[l..r], so add 1 to the count each time. ' +
      'Check l >= 0 yourself: in Python, s[-1] is the last letter and not an error.',
    code: `def count_substrings(s: str) -> int:
    count = 0
    for c in range(2 * len(s) - 1):
        l = c // 2
        r = l + c % 2
        while l >= 0 and r < len(s) and s[l] == s[r]:
            count += 1
            l -= 1
            r += 1
    return count`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12],
    watch: ['c', 'l', 'r', 'count'],
    iterationColumns: ['c', 'count'],
  },
  watch: ['c', 'l', 'r', 'count'],
  iterationColumns: ['c', 'count'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    let message: Visual['message'];
    if (ctx.line === lineOf(EXPAND_CODE, 'while (l >= 0') && ctx.kind === 'loop') {
      const l = v.l as number;
      const r = v.r as number;
      message = ctx.cond
        ? { text: `"${s.slice(l, r + 1)}" is a palindrome: count it`, tone: 'success' }
        : { text: l < 0 || r >= s.length ? 'Reached the end of s: next center' : `s[${l}] = ${s[l]} and s[${r}] = ${s[r]} differ: next center`, tone: 'info' };
    }
    return visual(ctx, [expandView(ctx)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const palindromicSubstrings = defineProblem({
  id: 'palindromic-substrings',
  title: 'Palindromic Substrings',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/palindromic-substrings',
  description:
    'You are given a string s. Return the number of substrings of s that are palindromes. ' +
    'A substring is a contiguous part of the string, and the same text at different positions counts separately.',
  solutions: [table, expand],
});
