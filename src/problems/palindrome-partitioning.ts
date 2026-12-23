import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, gridView, lift, mark, markCell, pointer, range, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Palindrome Partitioning (NeetCode 150 · Backtracking)
 * Cut s into pieces so that every piece is a palindrome. Return every way to do it.
 * Build the cuts from left to right: the next piece starts where the last one ended.
 *
 * Two solutions:
 * - Check each piece:         test every candidate piece with a two-pointer palindrome check
 * - Palindrome table first:   fill pal[i][j] = "is s[i..j] a palindrome?" once; then each test is one lookup
 *
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['aab'], expected: [['a', 'a', 'b'], ['aa', 'b']] },
  { name: 'Example 2', args: ['a'], expected: [['a']] },
  { name: 'Nested palindromes', args: ['abba'], expected: [['a', 'b', 'b', 'a'], ['a', 'bb', 'a'], ['abba']] },
];

/** s as letters, with the current piece start..end marked. `endExclusive` is true when end is one past the piece. */
function letters(v: Record<string, Value>, endExclusive: boolean) {
  const s = array('s-letters', (v.s as string).split(''), 's');
  const start = v.start as number | undefined;
  const end = v.end as number | undefined;
  if (start !== undefined) {
    mark(s, range(0, start, 'done'));
    pointer(s, 'start', start, 'green');
  }
  if (start !== undefined && end !== undefined) {
    const last = endExclusive ? end - 1 : end;
    mark(s, range(start, last + 1, 'compare'));
    pointer(s, 'end', end, 'orange');
  }
  return s;
}

function partsArray(v: Record<string, Value>) {
  const stack = v.stack as Value[][] | undefined;
  const st = listOfLists('stack', stack?.map((x) => x[1]), 'stack of partial cuts (top →), next start below');
  if (st && stack) st.indexLabels = stack.map((x) => String(x[0]));
  return st;
}

// ════════════════════════════ Solution 1: Check each piece ════════════════════════════
const checkEach: SolutionSource = {
  name: 'Check each piece',
  approach:
    'A stack item [start, parts] has cut s[0..start - 1] into palindromes. If start reaches the end, parts is an answer. ' +
    'Otherwise try every next piece s[start..end - 1]; if it is a palindrome (checked with two pointers in a helper), push the longer cut. ' +
    'The helper costs O(n) per piece.',
  complexity: { time: 'O(n · 2ⁿ)', space: 'O(n) per partial cut' },
  functionName: 'partition',
  code: `function partition(s) {
    const res = [];
    const stack = [[0, []]];
    while (stack.length > 0) {
        const [start, parts] = stack.pop();
        if (start === s.length) {
            res.push(parts);
            continue;
        }
        for (let end = s.length; end > start; end--) {
            const piece = s.slice(start, end);
            if (isPalindrome(piece)) {
                stack.push([end, [...parts, piece]]);
            }
        }
    }
    return res;
}

// True when t reads the same both ways.
function isPalindrome(t) {
    let l = 0;
    let r = t.length - 1;
    while (l < r) {
        if (t[l] !== t[r]) {
            return false;
        }
        l++;
        r--;
    }
    return true;
}`,
  python: {
    functionName: 'partition',
    approach:
      'A stack item (start, parts) has cut s[:start] into palindromes. If start reaches the end, parts is an answer. ' +
      'Otherwise try every next piece s[start:end]. If it is a palindrome, add the longer cut to the stack. ' +
      'The helper compares the piece with t[::-1], which is the piece backward. This costs O(n) per piece. ' +
      'The recursive version calls itself with end as the new start.',
    code: `def partition(s: str) -> list[list[str]]:
    res = []
    stack = [(0, [])]
    while stack:
        start, parts = stack.pop()
        if start == len(s):
            res.append(parts)
            continue
        for end in reversed(range(start + 1, len(s) + 1)):
            piece = s[start:end]
            if is_palindrome(piece):
                stack.append((end, parts + [piece]))
    return res


# True when t reads the same both ways.
def is_palindrome(t: str) -> bool:
    return t == t[::-1]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 17, 0, 0, 0, 0, 0],
    watch: ['start', 'piece', 'parts'],
    iterationColumns: ['start', 'parts'],
  },
  watch: ['start', 'piece', 'parts'],
  iterationColumns: ['start', 'parts'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = letters(v, true);
    let message: Visual['message'];
    if (ctx.line === 12 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `"${v.piece}" is a palindrome`, tone: 'success' } : { text: `"${v.piece}" is not a palindrome`, tone: 'info' };
      lift(s, ...range(v.start as number, v.end as number, 'compare').map(([k]) => k));
    }
    if (ctx.line === 7) message = { text: `All of s is cut: ${JSON.stringify(v.parts)}`, tone: 'success' };
    return visual(ctx, [s, v.parts ? array('parts', v.parts as Value[]) : undefined, partsArray(v), listOfLists('res', v.res as Value[], 'res', ctx.line === 8)], message);
  },
};

// ════════════════════════════ Solution 2: Palindrome table first ════════════════════════════
const table: SolutionSource = {
  name: 'Palindrome table first',
  approach:
    'First fill pal[i][j]: s[i..j] is a palindrome when its ends match and the inside s[i + 1..j - 1] is one too (or is shorter than 2). ' +
    'Going from i = n - 1 down, the inside is always filled already. Then run the same search, but each palindrome test is a lookup.',
  complexity: { time: 'O(n · 2ⁿ), with O(n²) for the table', space: 'O(n²)' },
  functionName: 'partition',
  code: `function partition(s) {
    const n = s.length;
    const pal = Array.from({ length: n }, () => new Array(n).fill(false));
    for (let i = n - 1; i >= 0; i--) {
        for (let j = i; j < n; j++) {
            pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1]);
        }
    }
    const res = [];
    const stack = [[0, []]];
    while (stack.length > 0) {
        const [start, parts] = stack.pop();
        if (start === n) {
            res.push(parts);
            continue;
        }
        for (let end = n - 1; end >= start; end--) {
            if (pal[start][end]) {
                stack.push([end + 1, [...parts, s.slice(start, end + 1)]]);
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'partition',
    code: `def partition(s: str) -> list[list[str]]:
    n = len(s)
    pal = [[False] * n for _ in range(n)]
    for i in reversed(range(n)):
        for j in range(i, n):
            pal[i][j] = s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1])
    res = []
    stack = [(0, [])]
    while stack:
        start, parts = stack.pop()
        if start == n:
            res.append(parts)
            continue
        for end in reversed(range(start, n)):
            if pal[start][end]:
                stack.append((end + 1, parts + [s[start:end + 1]]))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 23],
    watch: ['i', 'j', 'start', 'end'],
    iterationColumns: ['i', 'start', 'parts'],
  },
  watch: ['i', 'j', 'start', 'end'],
  iterationColumns: ['i', 'start', 'parts'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const pal = v.pal as boolean[][] | undefined;
    const g = pal ? gridView('pal-table', pal, { label: 'pal[i][j]: is s[i..j] a palindrome?', show: (x) => (x ? 'T' : '·'), state: (_r, _c, x) => (x ? 'match' : undefined) }) : undefined;
    let message: Visual['message'];
    // The j loop ends with j = n: no square then.
    if (g && v.i !== undefined && v.j !== undefined && (v.j as number) < pal!.length) {
      markCell(g, v.i as number, v.j as number, 'active');
      g.lifted = [{ r: v.i as number, c: v.j as number }];
      if ((v.j as number) - (v.i as number) >= 2) markCell(g, (v.i as number) + 1, (v.j as number) - 1, 'compare');
    }
    // The end loop finishes with end = start - 1: no square then.
    if (g && v.start !== undefined && v.end !== undefined && (v.end as number) >= (v.start as number)) {
      markCell(g, v.start as number, v.end as number, 'active');
      g.lifted = [{ r: v.start as number, c: v.end as number }];
    }
    if (ctx.line === 14) message = { text: `All of s is cut: ${JSON.stringify(v.parts)}`, tone: 'success' };
    const s = letters(v, false);
    if (v.i !== undefined && v.j !== undefined) {
      mark(s, [[v.i as number, 'compare'], [v.j as number, 'compare']]);
      pointer(s, 'i', v.i as number, 'blue');
      pointer(s, 'j', v.j as number, 'purple');
    }
    return visual(ctx, [g, s, v.parts ? array('parts', v.parts as Value[]) : undefined, partsArray(v), listOfLists('res', v.res as Value[], 'res', ctx.line === 15)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const palindromePartitioning = defineProblem({
  id: 'palindrome-partitioning',
  title: 'Palindrome Partitioning',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/palindrome-partitioning',
  description:
    'You are given a string s. Split it into substrings so that every substring is a palindrome. Return all possible ways to split it, in any order.',
  solutions: [checkEach, table],
});
