import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Word Break (NeetCode 150 · 1-D Dynamic Programming)
 * dp[i] says if the first i letters can be split into dictionary words. dp[i] is true when some word ends at i
 * and the part before it, the first j letters, can be split (dp[j]).
 *
 * Two solutions:
 * - Every split point: for each i, try every j < i and look up s[j..i) in a set (O(n³) with the slicing)
 * - Every word:        for each i, try each word as the last piece (O(n · words · word length))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['neetcode', ['neet', 'code']], expected: true },
  { name: 'Example 2', args: ['applepenapple', ['apple', 'pen', 'ape']], expected: true },
  { name: 'Example 3', args: ['catsincars', ['cats', 'cat', 'sin', 'in', 'car']], expected: false },
];

/** The letters with the piece s[from..to) being tested, and the dp row with dp[from] read and dp[to] being filled. */
function draw(ctx: StepContext, from: number | undefined, testing: boolean) {
  const v = ctx.vars;
  const s = v.s as string;
  const dp = v.dp as boolean[] | undefined;
  const i = v.i as number | undefined;
  const at = i !== undefined && i <= s.length ? i : undefined;
  const letters = array('s-letters', s.split(''), 's');
  if (s.length >= 10) letters.compact = true;
  if (at !== undefined && from !== undefined && from >= 0 && testing) {
    mark(letters, range(from, at, 'compare'));
    lift(letters, ...range(from, at, 'compare').map(([k]) => k));
  }
  const row = dp
    ? dpRow('dp-row', dp.map((x) => (x ? 'T' : 'F')), 'dp (can the first i letters be split?)', {
        at,
        reads: testing && from !== undefined ? [from] : [],
        dim: (k) => at !== undefined && k > at,
        good: (k) => dp[k],
      })
    : undefined;
  if (row) pointer(row, 'j', testing && from !== undefined && from >= 0 && from !== at ? from : undefined, 'orange');
  return { letters, row };
}

// ════════════════════════════ Solution 1: Every split point ════════════════════════════
const SPLIT_CODE = `function wordBreak(s, wordDict) {
    const words = new Set(wordDict);
    const dp = new Array(s.length + 1).fill(false);
    dp[0] = true;
    for (let i = 1; i <= s.length; i++) {
        for (let j = 0; j < i; j++) {
            if (dp[j] && words.has(s.slice(j, i))) {
                dp[i] = true;
                break;
            }
        }
    }
    return dp[s.length];
}`;

const everySplit: SolutionSource = {
  name: 'Every split point',
  approach:
    'dp[i] is true when the first i letters can be split into words. dp[0] = true (nothing to split). For each i, try every split j < i: ' +
    'if the first j letters can be split (dp[j]) and s[j..i) is a word, then dp[i] is true. Put the words in a set for fast lookups.',
  complexity: { time: 'O(n³)', space: 'O(n + words)' },
  functionName: 'wordBreak',
  code: SPLIT_CODE,
  python: {
    functionName: 'word_break',
    code: `def word_break(s: str, word_dict: list[str]) -> bool:
    words = set(word_dict)
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[len(s)]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 13],
    vars: { word_dict: 'wordDict' },
    watch: ['i', 'j', 's[j:i]', 'dp'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'j', 's.slice(j, i)', 'dp'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    const j = v.j as number | undefined;
    const i = v.i as number | undefined;
    const testing = ctx.line === lineOf(SPLIT_CODE, 'if (dp[j]') && ctx.kind === 'test';
    const { letters, row } = draw(ctx, j, testing);
    let message: Visual['message'];
    if (testing) {
      const piece = s.slice(j!, i!);
      const dp = v.dp as boolean[];
      message = !dp[j!]
        ? { text: `The first ${j} letters cannot be split: skip`, tone: 'info' }
        : ctx.cond
          ? { text: `dp[${j}] is true and "${piece}" is a word, so dp[${i}] is true`, tone: 'success' }
          : { text: `"${piece}" is not a word`, tone: 'info' };
    }
    return visual(ctx, [letters, row], message);
  },
};

// ════════════════════════════ Solution 2: Every word ════════════════════════════
const WORD_CODE = `function wordBreak(s, wordDict) {
    const dp = new Array(s.length + 1).fill(false);
    dp[0] = true;
    for (let i = 1; i <= s.length; i++) {
        for (const w of wordDict) {
            if (i >= w.length && dp[i - w.length] && s.slice(i - w.length, i) === w) {
                dp[i] = true;
                break;
            }
        }
    }
    return dp[s.length];
}`;

const everyWord: SolutionSource = {
  name: 'Every word',
  approach:
    'Same dp, but instead of every split, try each word as the last piece. A word w can end at i when it fits (i >= w.length), ' +
    'the letters before it can be split (dp[i - w.length]), and s ends with w at i. There are usually far fewer words than split points.',
  complexity: { time: 'O(n · words · word length)', space: 'O(n)' },
  functionName: 'wordBreak',
  code: WORD_CODE,
  python: {
    functionName: 'word_break',
    approach:
      'Same dp, but instead of every split, try each word as the last piece. A word w can end at i when it fits (i >= len(w)), ' +
      'the letters before it can be split (dp[i - len(w)]), and s ends with w at i. There are usually far fewer words than split points. ' +
      'Check that the word fits first: a negative index is not an error in Python, it reads from the end.',
    code: `def word_break(s: str, word_dict: list[str]) -> bool:
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for w in word_dict:
            if i >= len(w) and dp[i - len(w)] and s[i - len(w):i] == w:
                dp[i] = True
                break
    return dp[len(s)]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 12],
    vars: { word_dict: 'wordDict' },
    watch: ['i', 'w', 'dp'],
    iterationColumns: ['i', 'dp[i]'],
  },
  watch: ['i', 'w', 'dp'],
  iterationColumns: ['i', 'dp[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const s = v.s as string;
    const i = v.i as number | undefined;
    const w = v.w as string | undefined;
    const testing = ctx.line === lineOf(WORD_CODE, 'if (i >= w.length') && ctx.kind === 'test';
    const from = i !== undefined && w !== undefined ? i - w.length : undefined;
    const { letters, row } = draw(ctx, from, testing);
    let message: Visual['message'];
    if (testing) {
      const dp = v.dp as boolean[];
      message = from! < 0
        ? { text: `"${w}" does not fit in the first ${i} letters`, tone: 'info' }
        : !dp[from!]
          ? { text: `The first ${from} letters cannot be split: "${w}" cannot end here`, tone: 'info' }
          : ctx.cond
            ? { text: `"${w}" ends at ${i} and dp[${from}] is true, so dp[${i}] is true`, tone: 'success' }
            : { text: `s[${from}..${i}) is "${s.slice(from!, i!)}", not "${w}"`, tone: 'info' };
    }
    const words = array('words', v.wordDict as Value[], 'wordDict');
    const k = ctx.loop?.line === lineOf(WORD_CODE, 'for (const w') ? ctx.loop.index : undefined;
    pointer(words, 'w', k, 'orange');
    lift(words, k);
    return visual(ctx, [words, letters, row], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const wordBreak = defineProblem({
  id: 'word-break',
  title: 'Word Break',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/word-break',
  description:
    'You are given a string s and a list of words wordDict. Return true if s can be split into a sequence of words from the list. ' +
    'You may reuse a word any number of times.',
  solutions: [everySplit, everyWord],
});
