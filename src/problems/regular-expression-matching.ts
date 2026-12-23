import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpTable, lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Regular Expression Matching (NeetCode 150 · 2-D Dynamic Programming)
 * "." matches any letter; "x*" matches zero or more x. The whole string must match the whole pattern.
 * A state is (i, j): s from i and p from j are still to be matched. With a star, either skip "x*" (j + 2)
 * or, if x matches s[i], use it once and stay on the star (i + 1, j).
 *
 * Two solutions:
 * - Backtracking: explore the states with a stack, without remembering any (exponential in the worst case)
 * - DP table:     dp[i][j] says if s[i..] matches p[j..]; fill from the end (O(m · n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['aa', '.b'], expected: false },
  { name: 'Example 2', args: ['nnn', 'n*'], expected: true },
  { name: 'Example 3', args: ['xyz', '.*z'], expected: true },
  { name: 'Stars that match nothing', args: ['aab', 'c*a*b'], expected: true },
];

/** s and p, with the parts already matched faded and i, j as pointers. */
function strings(ctx: StepContext) {
  const v = ctx.vars;
  const s = v.s as string;
  const p = v.p as string;
  const i = v.i as number | undefined;
  const j = v.j as number | undefined;
  const a = array('s-letters', s.split(''), 's');
  const b = array('p-letters', p.split(''), 'p');
  if (i !== undefined && i >= 0 && i <= s.length) {
    mark(a, range(0, i, 'done'));
    pointer(a, 'i', i, 'blue');
    lift(a, i);
  }
  if (j !== undefined && j >= 0 && j <= p.length) {
    mark(b, range(0, j, 'done'));
    pointer(b, 'j', j, 'orange');
    lift(b, j);
    if (j + 1 < p.length && p[j + 1] === '*') mark(b, [[j, 'compare'], [j + 1, 'compare']]);
  }
  return [a, b];
}

// ════════════════════════════ Solution 1: Backtracking ════════════════════════════
const BACK_CODE = `function isMatch(s, p) {
    const stack = [[0, 0]];
    while (stack.length > 0) {
        const [i, j] = stack.pop();
        if (j === p.length) {
            if (i === s.length) {
                return true;
            }
            continue;
        }
        const first = i < s.length && (p[j] === '.' || p[j] === s[i]);
        if (j + 1 < p.length && p[j + 1] === '*') {
            stack.push([i, j + 2]);
            if (first) {
                stack.push([i + 1, j]);
            }
        } else if (first) {
            stack.push([i + 1, j + 1]);
        }
    }
    return false;
}`;

const backtracking: SolutionSource = {
  name: 'Backtracking',
  approach:
    'The stack holds states [i, j]: s from i must still match p from j. If the pattern is used up, it is a match only if s is too. ' +
    'first says if p[j] matches s[i]. If p[j + 1] is "*", there are two choices: skip "x*" ([i, j + 2]), or if first, use it once ' +
    'and stay on it ([i + 1, j]). Without a star, first must hold: move both ([i + 1, j + 1]). An empty stack means no way works.',
  complexity: { time: 'O(2^(m + n)) in the worst case', space: 'O(m + n)' },
  functionName: 'isMatch',
  code: BACK_CODE,
  python: {
    functionName: 'is_match',
    code: `def is_match(s: str, p: str) -> bool:
    stack = [(0, 0)]
    while stack:
        i, j = stack.pop()
        if j == len(p):
            if i == len(s):
                return True
            continue
        first = i < len(s) and p[j] in (s[i], ".")
        if j + 1 < len(p) and p[j + 1] == "*":
            stack.append((i, j + 2))
            if first:
                stack.append((i + 1, j))
        elif first:
            stack.append((i + 1, j + 1))
    return False`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 11, 12, 13, 14, 15, 17, 18, 21],
    watch: ['i', 'j', 'first', 'stack'],
    iterationColumns: ['i', 'j', 'stack'],
  },
  watch: ['i', 'j', 'first', 'stack'],
  iterationColumns: ['i', 'j', 'stack'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const p = v.p as string;
    const L = (t: string) => ctx.line === lineOf(BACK_CODE, t);
    let message: Visual['message'];
    if (L('stack.push([i, j + 2])')) message = { text: `"${p.slice(v.j as number, (v.j as number) + 2)}" may match nothing: try skipping it`, tone: 'info' };
    if (L('stack.push([i + 1, j])')) message = { text: `"${p[v.j as number]}" matches "${(v.s as string)[v.i as number]}": try using the star once more`, tone: 'info' };
    if (L('stack.push([i + 1, j + 1])')) message = { text: `"${p[v.j as number]}" matches: move both on`, tone: 'success' };
    if (L('continue;')) message = { text: 'The pattern is used up but s is not: dead end', tone: 'warning' };
    if (L('} else if (first)') && ctx.kind === 'test' && !ctx.cond) message = { text: 'No match here: dead end', tone: 'warning' };
    const stack = v.stack as number[][] | undefined;
    const st = listOfLists('stack', stack, 'stack of [i, j] to try (top at the right)');
    return visual(ctx, [...strings(ctx), st], message);
  },
};

// ════════════════════════════ Solution 2: DP table ════════════════════════════
const DP_CODE = `function isMatch(s, p) {
    const m = s.length;
    const n = p.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
    dp[m][n] = true;
    for (let i = m; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
            const first = i < m && (p[j] === '.' || p[j] === s[i]);
            if (j + 1 < n && p[j + 1] === '*') {
                dp[i][j] = dp[i][j + 2] || (first && dp[i + 1][j]);
            } else {
                dp[i][j] = first && dp[i + 1][j + 1];
            }
        }
    }
    return dp[0][0];
}`;

const table: SolutionSource = {
  name: 'DP table',
  approach:
    'dp[i][j] is true when s from i matches p from j. Both empty match: dp[m][n] = true. Fill from the bottom-right, ' +
    'so the states each cell needs are ready. With a star at j + 1: skip it (dp[i][j + 2]) or, if first, use it once (dp[i + 1][j]). ' +
    'Without: first and dp[i + 1][j + 1]. The answer is dp[0][0].',
  complexity: { time: 'O(m · n)', space: 'O(m · n)' },
  functionName: 'isMatch',
  code: DP_CODE,
  python: {
    functionName: 'is_match',
    code: `def is_match(s: str, p: str) -> bool:
    m = len(s)
    n = len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[m][n] = True
    for i in range(m, -1, -1):
        for j in range(n - 1, -1, -1):
            first = i < m and p[j] in (s[i], ".")
            if j + 1 < n and p[j + 1] == "*":
                dp[i][j] = dp[i][j + 2] or (first and dp[i + 1][j])
            else:
                dp[i][j] = first and dp[i + 1][j + 1]
    return dp[0][0]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16],
    watch: ['i', 'j', 'first', 'dp[i][j]'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'j', 'first', 'dp[i][j]'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as boolean[][] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const star = ctx.line === lineOf(DP_CODE, 'dp[i][j] = dp[i][j + 2]');
    const plain = ctx.line === lineOf(DP_CODE, 'dp[i][j] = first &&');
    const reads: [number, number][] = star ? [[i!, j! + 2], ...(v.first ? [[i! + 1, j!] as [number, number]] : [])] : plain && v.first ? [[i! + 1, j! + 1]] : [];
    let message: Visual['message'];
    if (star) message = { text: `Star: skip "${(v.p as string).slice(j!, j! + 2)}" (dp[${i}][${j! + 2}])${v.first ? ` or use it once (dp[${i! + 1}][${j}])` : ''}`, tone: 'info' };
    if (plain) message = v.first ? { text: `"${(v.p as string)[j!]}" matches: same as dp[${i! + 1}][${j! + 1}]`, tone: 'info' } : { text: 'No match here: false', tone: 'info' };
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp (row i: s from i; column j: p from j)', {
          at: i !== undefined && j !== undefined && i >= 0 && j >= 0 ? [i, j] : undefined,
          atName: 'i,j',
          reads,
          show: (x) => (x ? 'T' : 'F'),
          good: (_r, _c, x) => x === true,
        })
      : undefined;
    return visual(ctx, [...strings(ctx), g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const regularExpressionMatching = defineProblem({
  id: 'regular-expression-matching',
  title: 'Regular Expression Matching',
  difficulty: 'Hard',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/regular-expression-matching',
  description:
    'You are given a string s and a pattern p. "." matches any single letter, and "*" matches zero or more of the letter before it. ' +
    'Return true if the pattern matches the whole string.',
  solutions: [backtracking, table],
});
