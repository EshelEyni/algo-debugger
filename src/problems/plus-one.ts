import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Plus One (NeetCode 150 · Math & Geometry)
 * Add 1 to a number given as an array of digits.
 *
 * Two solutions:
 * - Full carry:      add with a carry through every digit, like on paper (always O(n))
 * - Stop at a non-9: a digit below 9 just goes up by 1 and nothing else changes; only 9s turn to 0 (stops early)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3, 4]], expected: [1, 2, 3, 5] },
  { name: 'Example 2', args: [[9, 9, 9]], expected: [1, 0, 0, 0] },
  { name: 'A 9 at the end', args: [[1, 2, 9]], expected: [1, 3, 0] },
];

// ════════════════════════════ Solution 1: Full carry ════════════════════════════
const CARRY_CODE = `function plusOne(digits) {
    const res = [...digits];
    let carry = 1;
    for (let i = res.length - 1; i >= 0; i--) {
        const sum = res[i] + carry;
        res[i] = sum % 10;
        carry = Math.floor(sum / 10);
    }
    if (carry > 0) {
        res.unshift(carry);
    }
    return res;
}`;

const fullCarry: SolutionSource = {
  name: 'Full carry',
  approach:
    'Add like on paper: start with a carry of 1 (the "+ 1"). At each digit from the right, sum = digit + carry; keep sum % 10 and carry the rest. ' +
    'If a carry is left after the first digit, put it in front.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'plusOne',
  code: CARRY_CODE,
  python: {
    functionName: 'plus_one',
    code: `def plus_one(digits: list[int]) -> list[int]:
    res = digits.copy()
    carry = 1
    for i in reversed(range(len(res))):
        total = res[i] + carry
        res[i] = total % 10
        carry = total // 10
    if carry > 0:
        res.insert(0, carry)
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 12],
    vars: { total: 'sum' },
    watch: ['i', 'carry', 'res'],
    iterationColumns: ['i', 'carry', 'res'],
  },
  watch: ['i', 'carry', 'res'],
  iterationColumns: ['i', 'carry', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const res = v.res as number[] | undefined;
    const i = v.i as number | undefined;
    let a;
    let message: Visual['message'];
    if (res) {
      a = array('res', res);
      const inI = i !== undefined && i >= 0;
      if (inI) {
        mark(a, [...range(i + 1, res.length, 'done'), [i, 'active']]);
        lift(a, i);
      }
      pointer(a, 'i', inI ? i : undefined, 'blue');
      if (ctx.line === lineOf(CARRY_CODE, 'res[i] = sum % 10')) message = { text: `${res[i!]} + ${v.carry} = ${v.sum}: write ${(v.sum as number) % 10}, carry ${Math.floor((v.sum as number) / 10)}`, tone: 'info' };
      if (ctx.line === lineOf(CARRY_CODE, 'res.unshift(carry)')) message = { text: `A carry of ${v.carry} is left: put it in front`, tone: 'warning' };
    }
    return visual(ctx, [array('digits', v.digits as number[]), a], message);
  },
};

// ════════════════════════════ Solution 2: Stop at a non-9 ════════════════════════════
const EARLY_CODE = `function plusOne(digits) {
    for (let i = digits.length - 1; i >= 0; i--) {
        if (digits[i] < 9) {
            digits[i]++;
            return digits;
        }
        digits[i] = 0;
    }
    return [1, ...digits];
}`;

const stopEarly: SolutionSource = {
  name: 'Stop at a non-9',
  approach:
    'Walk from the last digit. A digit below 9 takes the 1 without a carry: add it and stop. A 9 becomes 0 and passes a carry left. ' +
    'If every digit was 9, they are all 0 now: put a 1 in front.',
  complexity: { time: 'O(n), but usually stops early', space: 'O(1) unless all digits are 9' },
  functionName: 'plusOne',
  code: EARLY_CODE,
  python: {
    functionName: 'plus_one',
    code: `def plus_one(digits: list[int]) -> list[int]:
    for i in reversed(range(len(digits))):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits`,
    lines: [1, 2, 3, 4, 5, 7, 9],
    watch: ['i', 'digits[i]', 'digits'],
    iterationColumns: ['i', 'digits'],
  },
  watch: ['i', 'digits[i]', 'digits'],
  iterationColumns: ['i', 'digits'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const digits = v.digits as number[];
    const i = v.i as number | undefined;
    const a = array('digits', digits);
    const inI = i !== undefined && i >= 0;
    if (inI) {
      mark(a, [...range(i + 1, digits.length, 'done'), [i, 'active']]);
      lift(a, i);
    }
    pointer(a, 'i', inI ? i : undefined, 'blue');
    let message: Visual['message'];
    if (inI && ctx.line === lineOf(EARLY_CODE, 'if (digits[i] < 9)') && ctx.kind === 'test') message = ctx.cond ? { text: `${digits[i]} < 9: add 1 here and stop`, tone: 'success' } : { text: '9 + 1 = 10: write 0 and carry 1 left', tone: 'warning' };
    if (ctx.line === lineOf(EARLY_CODE, 'return [1, ...digits]')) message = { text: 'Every digit was 9: put a 1 in front', tone: 'warning' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const plusOne = defineProblem({
  id: 'plus-one',
  title: 'Plus One',
  difficulty: 'Easy',
  category: 'Math & Geometry',
  url: 'https://neetcode.io/problems/plus-one',
  description:
    'You are given a large integer as an array of digits, most significant first, with no leading zeros. ' +
    'Add one to it and return the result as an array of digits.',
  solutions: [fullCarry, stopEarly],
});
