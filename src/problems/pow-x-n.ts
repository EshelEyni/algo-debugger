import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf, windowRow } from './dp';
import { array, mark, pointer, visual } from './draw';

/*
 * Pow(x, n) (NeetCode 150 · Math & Geometry)
 * x to the power n, without a built-in power function. A negative n means 1 / x^|n|.
 *
 * Two solutions:
 * - Multiply n times: x · x · ... · x (O(n))
 * - Fast power:       square x and halve n; multiply in x when n's lowest bit is 1 (O(log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [2, 5], expected: 32 },
  { name: 'Example 2', args: [2, -3], expected: 0.125 },
  { name: 'Bigger power', args: [3, 13], expected: 1594323 },
];

// ════════════════════════════ Solution 1: Multiply n times ════════════════════════════
const LOOP_CODE = `function myPow(x, n) {
    let result = 1;
    for (let i = 0; i < Math.abs(n); i++) {
        result *= x;
    }
    return n < 0 ? 1 / result : result;
}`;

const multiply: SolutionSource = {
  name: 'Multiply n times',
  approach: 'Start from 1 and multiply by x, |n| times. For a negative n, the answer is 1 divided by that.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'myPow',
  code: LOOP_CODE,
  python: {
    functionName: 'my_pow',
    code: `def my_pow(x: float, n: int) -> float:
    result = 1
    for i in range(abs(n)):
        result *= x
    return 1 / result if n < 0 else result`,
    lines: [1, 2, 3, 4, 6],
    watch: ['i', 'result'],
    iterationColumns: ['i', 'result'],
  },
  watch: ['i', 'result'],
  iterationColumns: ['i', 'result'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if (ctx.line === lineOf(LOOP_CODE, 'result *= x')) message = { text: `${v.result} · ${v.x} = ${(v.result as number) * (v.x as number)} (x to the power ${(v.i as number) + 1})`, tone: 'info' };
    return visual(ctx, [windowRow('values', 'values', [['x', v.x], ['n', v.n], ['i', v.i], ['result', v.result]], ctx.line === lineOf(LOOP_CODE, 'result *= x') ? 'result' : undefined)], message);
  },
};

// ════════════════════════════ Solution 2: Fast power ════════════════════════════
const FAST_CODE = `function myPow(x, n) {
    if (n < 0) {
        x = 1 / x;
        n = -n;
    }
    let result = 1;
    let base = x;
    while (n > 0) {
        if (n % 2 === 1) {
            result *= base;
        }
        base *= base;
        n = Math.floor(n / 2);
    }
    return result;
}`;

const fastPower: SolutionSource = {
  name: 'Fast power',
  approach:
    'Write n in binary: x^13 = x^8 · x^4 · x^1, since 13 = 1101. base runs through x, x², x⁴, x⁸ by squaring. Each round, if n\'s lowest bit is 1, ' +
    'multiply base into result. Then halve n to move to the next bit. A negative n uses 1 / x instead. Only about log₂ n rounds.',
  complexity: { time: 'O(log n)', space: 'O(1)' },
  functionName: 'myPow',
  code: FAST_CODE,
  python: {
    functionName: 'my_pow',
    code: `def my_pow(x: float, n: int) -> float:
    if n < 0:
        x = 1 / x
        n = -n
    result = 1
    base = x
    while n > 0:
        if n % 2 == 1:
            result *= base
        base *= base
        n //= 2
    return result`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 15],
    watch: ['n', 'base', 'result'],
    iterationColumns: ['n', 'base', 'result'],
  },
  watch: ['n', 'base', 'result'],
  iterationColumns: ['n', 'base', 'result'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number;
    const bitsText = n > 0 ? n.toString(2) : '0';
    const bits = array('n-bits', bitsText.split(''), `n = ${n} in binary (the last bit is read now)`);
    if (n > 0) {
      mark(bits, [[bitsText.length - 1, bitsText.endsWith('1') ? 'match' : 'dim']]);
      pointer(bits, 'lowest bit', bitsText.length - 1, 'blue');
    }
    let message: Visual['message'];
    if (ctx.line === lineOf(FAST_CODE, 'if (n % 2 === 1)') && ctx.kind === 'test') message = ctx.cond ? { text: `The lowest bit is 1: multiply base ${v.base} into result`, tone: 'success' } : { text: 'The lowest bit is 0: skip this base', tone: 'info' };
    if (ctx.line === lineOf(FAST_CODE, 'base *= base')) message = { text: `Square base: ${v.base} → ${(v.base as number) ** 2}`, tone: 'info' };
    if (ctx.line === lineOf(FAST_CODE, 'x = 1 / x')) message = { text: 'n is negative: use 1 / x and -n', tone: 'warning' };
    const L = (t: string) => ctx.line === lineOf(FAST_CODE, t);
    const w = windowRow('values', 'values', [['x', v.x], ['base', v.base], ['result', v.result]], L('result *= base') ? 'result' : L('base *= base') ? 'base' : undefined);
    return visual(ctx, [bits, w], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const powXN = defineProblem({
  id: 'pow-x-n',
  title: 'Pow(x, n)',
  difficulty: 'Medium',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/pow-x-n',
  description: 'Implement pow(x, n): return x raised to the power n. n can be negative. Do not use a built-in power function.',
  solutions: [multiply, fastPower],
});
