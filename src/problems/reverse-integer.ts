import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf, windowRow } from './dp';
import { array, visual } from './draw';

/*
 * Reverse Integer (NeetCode 150 · Bit Manipulation)
 * Reverse the digits of a 32-bit signed integer. If the result does not fit in 32 bits, return 0.
 *
 * Two solutions:
 * - String:          reverse the digits as text, then check the range
 * - Pop and push:    move digits one at a time; check for overflow before each push, without a bigger number type
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [1234], expected: 4321 },
  { name: 'Example 2', args: [-1234], expected: -4321 },
  { name: 'Example 3', args: [1234236467], expected: 0 },
];

// ════════════════════════════ Solution 1: String ════════════════════════════
const STRING_CODE = `function reverse(x) {
    const sign = x < 0 ? -1 : 1;
    const digits = String(Math.abs(x)).split('').reverse().join('');
    const r = sign * Number(digits);
    if (r < -2147483648 || r > 2147483647) {
        return 0;
    }
    return r;
}`;

const asString: SolutionSource = {
  name: 'String',
  approach:
    'Keep the sign aside. Write |x| as text, reverse the text and read it back as a number. If it is outside the 32-bit range ' +
    '(-2147483648 to 2147483647), return 0. This uses a bigger number than 32 bits for a moment, which the problem does not allow.',
  complexity: { time: 'O(digits)', space: 'O(digits)' },
  functionName: 'reverse',
  code: STRING_CODE,
  watch: ['sign', 'digits', 'r'],
  iterationColumns: [],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if (ctx.line === lineOf(STRING_CODE, 'if (r < -2147483648') && ctx.kind === 'test') message = ctx.cond ? { text: `${v.r} does not fit in 32 bits: return 0`, tone: 'danger' } : { text: `${v.r} fits in 32 bits`, tone: 'success' };
    const digits = v.digits as string | undefined;
    return visual(ctx, [array('x-digits', String(Math.abs(v.x as number)).split(''), `|x| (sign ${v.sign ?? '?'})`), digits ? array('reversed-digits', digits.split(''), 'reversed') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Pop and push ════════════════════════════
const POP_CODE = `function reverse(x) {
    const MAX = 2147483647;
    const MIN = -2147483648;
    let res = 0;
    while (x !== 0) {
        const d = x % 10;
        x = Math.trunc(x / 10);
        if (res > Math.trunc(MAX / 10) || (res === Math.trunc(MAX / 10) && d > 7)) {
            return 0;
        }
        if (res < Math.trunc(MIN / 10) || (res === Math.trunc(MIN / 10) && d < -8)) {
            return 0;
        }
        res = res * 10 + d;
    }
    return res;
}`;

const popPush: SolutionSource = {
  name: 'Pop and push',
  approach:
    'Pop the last digit d of x (x % 10 keeps x\'s sign) and push it onto res: res · 10 + d. Before pushing, make sure it cannot overflow: ' +
    'res · 10 + d > MAX happens exactly when res > MAX / 10, or res equals it and d > 7 (MAX ends in 7). The same for MIN, which ends in 8.',
  complexity: { time: 'O(digits)', space: 'O(1)' },
  functionName: 'reverse',
  code: POP_CODE,
  watch: ['x', 'd', 'res'],
  iterationColumns: ['x', 'd', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if (ctx.line === lineOf(POP_CODE, 'res = res * 10 + d')) message = { text: `${v.res} · 10 + ${v.d} = ${(v.res as number) * 10 + (v.d as number)}`, tone: 'info' };
    if (ctx.line === lineOf(POP_CODE, 'return 0;')) message = { text: `${v.res} · 10 + ${v.d} would be above 2147483647: return 0`, tone: 'danger' };
    if (ctx.line === lineOf(POP_CODE, 'return 0;', 2)) message = { text: `${v.res} · 10 + ${v.d} would be below -2147483648: return 0`, tone: 'danger' };
    const L = (t: string) => ctx.line === lineOf(POP_CODE, t);
    return visual(ctx, [windowRow('values', 'values', [['x', v.x], ['d', v.d], ['res', v.res]], L('const d') ? 'd' : L('x = Math.trunc') ? 'x' : L('res = res * 10') ? 'res' : undefined)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const reverseInteger = defineProblem({
  id: 'reverse-integer',
  title: 'Reverse Integer',
  difficulty: 'Medium',
  category: 'Bit Manipulation',
  url: 'https://neetcode.io/problems/reverse-integer',
  description:
    'You are given a signed 32-bit integer x. Return x with its digits reversed. If the result is outside the 32-bit range ' +
    '[-2^31, 2^31 - 1], return 0. Assume you cannot store numbers outside that range.',
  solutions: [asString, popPush],
});
