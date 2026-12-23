import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { bitsRow, widthFor } from './bits';
import { dpRow, lineOf } from './dp';
import { visual } from './draw';

/*
 * Counting Bits (NeetCode 150 · Bit Manipulation)
 * For every i from 0 to n, count the 1 bits of i.
 *
 * Two solutions:
 * - Count each: count every number's bits on its own with n & (n - 1) (O(n log n))
 * - DP:         i >> 1 is i without its last bit, and was counted already: res[i] = res[i >> 1] + (i & 1) (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [4], expected: [0, 1, 1, 2, 1] },
  { name: 'Example 2', args: [5], expected: [0, 1, 1, 2, 1, 2] },
];

// ════════════════════════════ Solution 1: Count each ════════════════════════════
const EACH_CODE = `function countBits(n) {
    const res = [];
    for (let i = 0; i <= n; i++) {
        let x = i;
        let count = 0;
        while (x !== 0) {
            x = x & (x - 1);
            count++;
        }
        res.push(count);
    }
    return res;
}`;

const countEach: SolutionSource = {
  name: 'Count each',
  approach: 'For each i, count its 1 bits on its own: x & (x - 1) clears the lowest 1 bit, so count the rounds until x is 0.',
  complexity: { time: 'O(n log n)', space: 'O(1) besides the output' },
  functionName: 'countBits',
  code: EACH_CODE,
  python: {
    functionName: 'count_bits',
    approach:
      'For each i, count its 1 bits on its own: x & (x - 1) clears the lowest 1 bit, so count the rounds until x is 0. ' +
      'Python also has a built-in way: i.bit_count(), or bin(i).count("1").',
    code: `def count_bits(n: int) -> list[int]:
    res = []
    for i in range(n + 1):
        x = i
        count = 0
        while x:
            x &= x - 1
            count += 1
        res.append(count)
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 12],
    watch: ['i', 'x', 'count', 'res'],
    iterationColumns: ['i', 'count', 'res'],
  },
  watch: ['i', 'x', 'count', 'res'],
  iterationColumns: ['i', 'count', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number;
    const w = widthFor(n);
    const x = v.x as number | undefined;
    const res = v.res as number[] | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(EACH_CODE, 'x = x & (x - 1)')) message = { text: 'Clear the lowest 1 bit of x', tone: 'info' };
    return visual(ctx, [x !== undefined ? bitsRow('x-bits', x, `x (counting the bits of i = ${v.i})`, w) : undefined, res ? dpRow('res-row', res, 'res', { at: v.i as number | undefined }) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: DP ════════════════════════════
const DP_CODE = `function countBits(n) {
    const res = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
        res[i] = res[i >> 1] + (i & 1);
    }
    return res;
}`;

const dp: SolutionSource = {
  name: 'DP',
  approach:
    'Shifting i right by one drops its last bit: i >> 1 has the same bits except that one. i >> 1 is smaller than i, so res[i >> 1] is ready. ' +
    'Add the dropped bit, i & 1.',
  complexity: { time: 'O(n)', space: 'O(1) besides the output' },
  functionName: 'countBits',
  code: DP_CODE,
  python: {
    functionName: 'count_bits',
    code: `def count_bits(n: int) -> list[int]:
    res = [0] * (n + 1)
    for i in range(1, n + 1):
        res[i] = res[i >> 1] + (i & 1)
    return res`,
    lines: [1, 2, 3, 4, 6],
    watch: ['i', 'i >> 1', 'i & 1', 'res'],
    iterationColumns: ['i', 'res'],
  },
  watch: ['i', 'i >> 1', 'i & 1', 'res'],
  iterationColumns: ['i', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number;
    const i = v.i as number | undefined;
    const res = v.res as number[] | undefined;
    const filling = ctx.line === lineOf(DP_CODE, 'res[i] = res[i >> 1]');
    let message: Visual['message'];
    const items = [res ? dpRow('res-row', res, 'res (1 bits of each number)', { at: i !== undefined && i <= n ? i : undefined, reads: filling ? [i! >> 1] : [], dim: (k) => i !== undefined && k > i }) : undefined];
    if (filling) {
      const w = widthFor(n);
      items.push(bitsRow('i-bits', i!, `i = ${i}`, w), bitsRow('half-bits', i! >> 1, `i >> 1 = ${i! >> 1} (the same bits without the last one)`, w));
      message = { text: `res[${i! >> 1}] + last bit ${i! & 1} = ${res![i! >> 1] + (i! & 1)}`, tone: 'info' };
    }
    return visual(ctx, items, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const countingBits = defineProblem({
  id: 'counting-bits',
  title: 'Counting Bits',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  url: 'https://neetcode.io/problems/counting-bits',
  description: 'You are given an integer n. Return an array of length n + 1, where the ith element is the number of 1 bits in i.',
  solutions: [countEach, dp],
});
