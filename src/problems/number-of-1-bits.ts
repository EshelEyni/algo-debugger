import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { bitsRow } from './bits';
import { lineOf } from './dp';
import { visual } from './draw';

/*
 * Number of 1 Bits (NeetCode 150 · Bit Manipulation)
 * Count the 1 bits of an unsigned 32-bit number.
 *
 * Two solutions:
 * - Check every bit: look at all 32 positions (always 32 rounds)
 * - Drop the lowest 1: n & (n - 1) clears the lowest 1 bit, so loop once per 1 bit
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [23], expected: 4 },
  { name: 'Example 2', args: [2147483645], expected: 30 },
  { name: 'One bit', args: [128], expected: 1 },
];

// ════════════════════════════ Solution 1: Check every bit ════════════════════════════
const EVERY_CODE = `function hammingWeight(n) {
    let count = 0;
    for (let i = 0; i < 32; i++) {
        if (((n >>> i) & 1) === 1) {
            count++;
        }
    }
    return count;
}`;

const everyBit: SolutionSource = {
  name: 'Check every bit',
  approach: 'For each position i from 0 to 31, shift n right by i so that bit lands at position 0, and test it with & 1. Count the 1s.',
  complexity: { time: 'O(32)', space: 'O(1)' },
  functionName: 'hammingWeight',
  code: EVERY_CODE,
  python: {
    functionName: 'hamming_weight',
    code: `def hamming_weight(n: int) -> int:
    count = 0
    for i in range(32):
        if (n >> i) & 1:
            count += 1
    return count`,
    lines: [1, 2, 3, 4, 5, 8],
    watch: ['i', 'count'],
    iterationColumns: ['i', 'count'],
  },
  watch: ['i', 'count'],
  iterationColumns: ['i', 'count'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const i = v.i as number | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(EVERY_CODE, 'if (((n >>> i)') && ctx.kind === 'test') message = ctx.cond ? { text: `Bit ${i} is 1: count it`, tone: 'success' } : { text: `Bit ${i} is 0`, tone: 'info' };
    return visual(ctx, [bitsRow('n-bits', v.n as number, `n = ${v.n} (count so far: ${v.count})`, 32, i, 'i')], message);
  },
};

// ════════════════════════════ Solution 2: Drop the lowest 1 ════════════════════════════
const DROP_CODE = `function hammingWeight(n) {
    let count = 0;
    while (n !== 0) {
        n = n & (n - 1);
        count++;
    }
    return count;
}`;

const dropLowest: SolutionSource = {
  name: 'Drop the lowest 1',
  approach:
    'n - 1 flips the lowest 1 bit of n to 0 and every 0 below it to 1. So n & (n - 1) is n with its lowest 1 bit cleared. ' +
    'Repeat until n is 0, counting the rounds: one round per 1 bit.',
  complexity: { time: 'O(number of 1 bits)', space: 'O(1)' },
  functionName: 'hammingWeight',
  code: DROP_CODE,
  python: {
    functionName: 'hamming_weight',
    approach:
      'n - 1 flips the lowest 1 bit of n to 0 and every 0 below it to 1. So n & (n - 1) is n with its lowest 1 bit cleared. ' +
      'Repeat until n is 0, counting the rounds: one round per 1 bit. ' +
      'Python also has a built-in way: n.bit_count(), or bin(n).count("1").',
    code: `def hamming_weight(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
    lines: [1, 2, 3, 4, 5, 7],
    watch: ['n', 'count'],
    iterationColumns: ['n', 'count'],
  },
  watch: ['n', 'count'],
  iterationColumns: ['n', 'count'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number;
    const low = n !== 0 ? Math.log2(n & -n) : undefined;
    const drop = ctx.line === lineOf(DROP_CODE, 'n = n & (n - 1)');
    let message: Visual['message'];
    if (drop) message = { text: `Clear the lowest 1 bit (bit ${low})`, tone: 'info' };
    const items = [bitsRow('n-bits', n, `n = ${n >>> 0} (count so far: ${v.count})`, 32)];
    if (drop) {
      const old = ctx.before.n as number;
      items.unshift(bitsRow('old-n-bits', old, `n before = ${old >>> 0}`, 32, Math.log2(old & -old), 'lowest 1'), bitsRow('n-minus-1-bits', old - 1, 'n - 1', 32));
    }
    return visual(ctx, items, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const numberOf1Bits = defineProblem({
  id: 'number-of-1-bits',
  title: 'Number of 1 Bits',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  url: 'https://neetcode.io/problems/number-of-one-bits',
  description: 'You are given an unsigned 32-bit integer n. Return the number of 1 bits in its binary form (its Hamming weight).',
  solutions: [everyBit, dropLowest],
});
