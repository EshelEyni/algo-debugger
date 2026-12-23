import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { bitsRow } from './bits';
import { lineOf } from './dp';
import { visual } from './draw';

/*
 * Sum of Two Integers (NeetCode 150 · Bit Manipulation)
 * Add a and b without + or -. Use the bit rules of addition: a bit of the sum is x ^ y ^ carry.
 *
 * Two solutions:
 * - Full adder per bit: walk the 32 bits like an adder circuit, one bit at a time (32 rounds)
 * - XOR and carry:      a ^ b adds without carries; (a & b) << 1 is the carries; repeat until no carry is left
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [1, 1], expected: 2 },
  { name: 'Example 2', args: [4, 7], expected: 11 },
  { name: 'A negative number', args: [-2, 3], expected: 1 },
];

// ════════════════════════════ Solution 1: Full adder per bit ════════════════════════════
const ADDER_CODE = `function getSum(a, b) {
    let res = 0;
    let carry = 0;
    for (let i = 0; i < 32; i++) {
        const x = (a >> i) & 1;
        const y = (b >> i) & 1;
        const bit = x ^ y ^ carry;
        carry = (x & y) | (x & carry) | (y & carry);
        res |= bit << i;
    }
    return res;
}`;

const adder: SolutionSource = {
  name: 'Full adder per bit',
  approach:
    'Add bit by bit from position 0, like on paper in base 2. The sum bit is x ^ y ^ carry (1 when an odd number of them are 1). ' +
    'The next carry is 1 when at least two of them are 1. Put the sum bit at position i of res. JavaScript bit operations use 32 bits, ' +
    'so negative numbers work too (two\'s complement).',
  complexity: { time: 'O(32)', space: 'O(1)' },
  functionName: 'getSum',
  code: ADDER_CODE,
  python: {
    functionName: 'get_sum',
    approach:
      'Add bit by bit from position 0, like on paper in base 2. The sum bit is x ^ y ^ carry (1 when an odd number of them are 1). ' +
      'The next carry is 1 when at least two of them are 1. Put the sum bit at position i of res. ' +
      'Python ints have no fixed size, so res is never negative by itself. If bit 31 is 1, the 32 bits mean a negative number (two\'s complement). ' +
      '~(res ^ MASK) turns them into that number.',
    code: `MASK = 0xFFFFFFFF  # 32 ones
MAX_INT = 0x7FFFFFFF


def get_sum(a: int, b: int) -> int:
    res = 0
    carry = 0
    for i in range(32):
        x = (a >> i) & 1
        y = (b >> i) & 1
        bit = x ^ y ^ carry
        carry = (x & y) | (x & carry) | (y & carry)
        res |= bit << i
    return res if res <= MAX_INT else ~(res ^ MASK)`,
    lines: [0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11],
    watch: ['i', 'x', 'y', 'carry', 'res'],
    iterationColumns: ['i', 'carry', 'res'],
  },
  watch: ['i', 'x', 'y', 'carry', 'res'],
  iterationColumns: ['i', 'carry', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const i = v.i as number | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(ADDER_CODE, 'carry = (x & y)')) message = { text: `Bit ${i}: ${v.x} + ${v.y} + carry ${v.carry} → sum bit ${v.bit}`, tone: 'info' };
    return visual(ctx, [bitsRow('a-bits', v.a as number, `a = ${v.a}`, 32, i, 'i'), bitsRow('b-bits', v.b as number, `b = ${v.b}`, 32, i, 'i'), bitsRow('res-bits', v.res as number, `res (carry = ${v.carry})`, 32, i, 'i')], message);
  },
};

// ════════════════════════════ Solution 2: XOR and carry ════════════════════════════
const XOR_CODE = `function getSum(a, b) {
    while (b !== 0) {
        const carry = (a & b) << 1;
        a = a ^ b;
        b = carry;
    }
    return a;
}`;

const xorCarry: SolutionSource = {
  name: 'XOR and carry',
  approach:
    'a ^ b is the sum without carrying: 1 + 1 gives 0. a & b marks where both bits are 1, which is where a carry starts; ' +
    'shifted left by one, it is the carry to add. So a + b = (a ^ b) + ((a & b) << 1). Repeat with these two numbers until the carry is 0.',
  complexity: { time: 'O(32)', space: 'O(1)' },
  functionName: 'getSum',
  code: XOR_CODE,
  python: {
    functionName: 'get_sum',
    approach:
      'a ^ b is the sum without carrying: 1 + 1 gives 0. a & b marks where both bits are 1, which is where a carry starts; ' +
      'shifted left by one, it is the carry to add. So a + b = (a ^ b) + ((a & b) << 1). Repeat with these two numbers until the carry is 0. ' +
      'Python ints have no fixed size, so with a negative number the carry would move left forever. & MASK keeps only the lowest 32 bits. ' +
      'At the end, if bit 31 is 1, the answer is negative, and ~(a ^ MASK) gives that number. ' +
      'The drawing shows each number as a signed 32-bit number. After a mask, Scope can show the same bits as a big positive number.',
    code: `MASK = 0xFFFFFFFF  # 32 ones
MAX_INT = 0x7FFFFFFF


def get_sum(a: int, b: int) -> int:
    while b != 0:
        carry = ((a & b) << 1) & MASK
        a = (a ^ b) & MASK
        b = carry
    return a if a <= MAX_INT else ~(a ^ MASK)`,
    lines: [0, 0, 0, 0, 1, 2, 3, 4, 5, 7],
    // | 0 reads the lowest 32 bits as a signed number, as JavaScript stores them.
    convert: (v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'number' ? x | 0 : x])),
    watch: ['a', 'b', 'carry'],
    iterationColumns: ['a', 'b'],
  },
  watch: ['a', 'b', 'carry'],
  iterationColumns: ['a', 'b'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const width = 32;
    let message: Visual['message'];
    if (ctx.line === lineOf(XOR_CODE, 'const carry')) message = { text: 'Carries start where both a and b have a 1', tone: 'info' };
    if (ctx.line === lineOf(XOR_CODE, 'a = a ^ b')) message = { text: `Sum without carries: ${v.a} ^ ${v.b} = ${(v.a as number) ^ (v.b as number)}`, tone: 'info' };
    const items = [bitsRow('a-bits', v.a as number, `a = ${v.a}`, width), bitsRow('b-bits', v.b as number, `b = ${v.b}`, width)];
    if (v.carry !== undefined) items.push(bitsRow('carry-bits', v.carry as number, `carry = ${v.carry}`, width));
    return visual(ctx, items, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const sumOfTwoIntegers = defineProblem({
  id: 'sum-of-two-integers',
  title: 'Sum of Two Integers',
  difficulty: 'Medium',
  category: 'Bit Manipulation',
  url: 'https://neetcode.io/problems/sum-of-two-integers',
  description: 'You are given two integers a and b. Return their sum without using the + or - operators.',
  solutions: [adder, xorCarry],
});
