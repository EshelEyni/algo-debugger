import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, mark, pointer, visual } from './draw';

/*
 * Happy Number (NeetCode 150 · Math & Geometry)
 * Replace n by the sum of the squares of its digits, again and again. n is happy if this reaches 1.
 * Otherwise the numbers repeat in a cycle forever.
 *
 * Two solutions:
 * - Seen set:          stop when a number repeats (O(log n) space)
 * - Fast and slow:     Floyd's cycle finding; slow moves one step, fast two; they meet in the cycle (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [100], expected: true },
  { name: 'Example 2', args: [101], expected: false },
];

const HELPER = `

function next(n) {
    let sum = 0;
    while (n > 0) {
        const d = n % 10;
        sum += d * d;
        n = Math.floor(n / 10);
    }
    return sum;
}`;

/** "1² + 0² + 1² = 2" for one step from n. */
function explain(n: number) {
  const digits = String(n).split('');
  const sum = digits.reduce((s, d) => s + Number(d) ** 2, 0);
  return `${digits.map((d) => `${d}²`).join(' + ')} = ${sum}`;
}

// ════════════════════════════ Solution 1: Seen set ════════════════════════════
const SET_CODE = `function isHappy(n) {
    const seen = new Set();
    while (n !== 1 && !seen.has(n)) {
        seen.add(n);
        n = next(n);
    }
    return n === 1;
}${HELPER}`;

const seenSet: SolutionSource = {
  name: 'Seen set',
  approach:
    'next(n) is the sum of the squares of n\'s digits. Keep stepping and remember every number seen. If n becomes 1, it is happy. ' +
    'If n repeats, the numbers are going around a cycle without 1, so it is not happy.',
  complexity: { time: 'O(log n)', space: 'O(log n)' },
  functionName: 'isHappy',
  code: SET_CODE,
  python: {
    functionName: 'is_happy',
    approach:
      'next_number(n) is the sum of the squares of the digits of n. divmod(n, 10) gives the rest of the number and its last digit in one call. ' +
      'Keep stepping and remember every number seen. If n becomes 1, it is happy. ' +
      'If n repeats, the numbers are going around a cycle without 1, so it is not happy.',
    code: `def is_happy(n: int) -> bool:
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = next_number(n)
    return n == 1


def next_number(n: int) -> int:
    total = 0
    while n > 0:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total`,
    lines: [1, 2, 3, 4, 5, 7, 0, 0, 0, 0, 0, 0, 0, 0],
    watch: ['n', 'seen'],
    iterationColumns: ['n', 'seen'],
  },
  watch: ['n', 'seen'],
  iterationColumns: ['n', 'seen'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const seen = v.seen as Set<number> | undefined;
    const list = seen ? [...seen] : [];
    const a = array('seen-values', list as Value[], 'seen');
    if (list.length >= 10) a.compact = true;
    const n = v.n as number;
    const k = list.indexOf(n);
    if (k >= 0) {
      mark(a, [[k, 'mismatch']]);
      pointer(a, 'n', k, 'orange');
    }
    let message: Visual['message'];
    if (ctx.line === lineOf(SET_CODE, 'n = next(n)')) message = { text: explain(n), tone: 'info' };
    if (ctx.line === lineOf(SET_CODE, 'while (n !== 1') && ctx.kind === 'loop' && !ctx.cond) message = n === 1 ? { text: 'Reached 1: happy', tone: 'success' } : { text: `${n} was seen before: a cycle without 1`, tone: 'danger' };
    return visual(ctx, [array('n-value', [n], 'n'), a], message);
  },
};

// ════════════════════════════ Solution 2: Fast and slow ════════════════════════════
const FLOYD_CODE = `function isHappy(n) {
    let slow = n;
    let fast = next(n);
    while (fast !== 1 && slow !== fast) {
        slow = next(slow);
        fast = next(next(fast));
    }
    return fast === 1;
}${HELPER}`;

const fastSlow: SolutionSource = {
  name: 'Fast and slow',
  approach:
    'The numbers form a path that ends in a cycle (1 → 1 is a cycle too). Move slow one step and fast two steps at a time. ' +
    'If there is a cycle without 1, fast laps slow and they meet. If fast reaches 1, n is happy. No set is needed.',
  complexity: { time: 'O(log n)', space: 'O(1)' },
  functionName: 'isHappy',
  code: FLOYD_CODE,
  python: {
    functionName: 'is_happy',
    code: `def is_happy(n: int) -> bool:
    slow = n
    fast = next_number(n)
    while fast != 1 and slow != fast:
        slow = next_number(slow)
        fast = next_number(next_number(fast))
    return fast == 1


def next_number(n: int) -> int:
    total = 0
    while n > 0:
        n, digit = divmod(n, 10)
        total += digit * digit
    return total`,
    lines: [1, 2, 3, 4, 5, 6, 8, 0, 0, 0, 0, 0, 0, 0, 0],
    watch: ['slow', 'fast'],
    iterationColumns: ['slow', 'fast'],
  },
  watch: ['slow', 'fast'],
  iterationColumns: ['slow', 'fast'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const a = array('pointers', [v.slow ?? '?', v.fast ?? '?'], 'slow and fast');
    a.indexLabels = ['slow', 'fast'];
    let message: Visual['message'];
    if (ctx.line === lineOf(FLOYD_CODE, 'while (fast !== 1') && ctx.kind === 'loop' && !ctx.cond) {
      mark(a, [[0, v.fast === 1 ? 'dim' : 'mismatch'], [1, v.fast === 1 ? 'match' : 'mismatch']]);
      message = v.fast === 1 ? { text: 'fast reached 1: happy', tone: 'success' } : { text: `slow and fast meet at ${v.slow}: a cycle without 1`, tone: 'danger' };
    }
    if (ctx.line === lineOf(FLOYD_CODE, 'slow = next(slow)')) message = { text: `slow: ${explain(v.slow as number)}`, tone: 'info' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const happyNumber = defineProblem({
  id: 'happy-number',
  title: 'Happy Number',
  difficulty: 'Easy',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/non-cyclical-number',
  description:
    'A happy number: replace it by the sum of the squares of its digits, and repeat. If this reaches 1, the number is happy. ' +
    'If it loops forever without reaching 1, it is not. Return true if n is happy.',
  solutions: [seenSet, fastSlow],
});
