import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { bitsRow } from './bits';
import { lineOf } from './dp';
import { array, visual } from './draw';

/*
 * Reverse Bits (NeetCode 150 · Bit Manipulation)
 * Reverse the 32 bits of an unsigned number: bit 0 becomes bit 31, bit 1 becomes bit 30, and so on.
 *
 * Two solutions:
 * - String:     write the 32 bits as text, reverse the text, read it back
 * - Bit by bit: take n's lowest bit and push it into res from the right, 32 times
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [21], expected: 2818572288 },
  { name: 'Example 2', args: [2147483644], expected: 1073741822 },
];

// ════════════════════════════ Solution 1: String ════════════════════════════
const STRING_CODE = `function reverseBits(n) {
    const bits = n.toString(2).padStart(32, '0');
    const reversed = bits.split('').reverse().join('');
    return parseInt(reversed, 2);
}`;

const asString: SolutionSource = {
  name: 'String',
  approach: 'Write n in binary with 32 digits (pad with zeros on the left). Reverse that text, and read it back as a binary number.',
  complexity: { time: 'O(32)', space: 'O(32)' },
  functionName: 'reverseBits',
  code: STRING_CODE,
  python: {
    functionName: 'reverse_bits',
    approach:
      'Write n in binary with 32 digits. The format 032b pads with zeros on the left. ' +
      'Reverse that text with the slice [::-1], and read it back with int(text, 2).',
    code: `def reverse_bits(n: int) -> int:
    bits = f"{n:032b}"
    reversed_bits = bits[::-1]
    return int(reversed_bits, 2)`,
    lines: [1, 2, 3, 4],
    vars: { reversed_bits: 'reversed' },
    watch: ['bits', 'reversed_bits'],
    iterationColumns: [],
  },
  watch: ['bits', 'reversed'],
  iterationColumns: [],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const bits = v.bits as string | undefined;
    const reversed = v.reversed as string | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(STRING_CODE, 'const reversed')) message = { text: 'Reverse the 32 digits', tone: 'info' };
    const row = (id: string, s: string, label: string) => ({ ...array(id, s.split(''), label), compact: true });
    return visual(ctx, [bits ? row('bits-text', bits, 'bits (n with 32 digits)') : undefined, reversed ? row('reversed-text', reversed, 'reversed') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Bit by bit ════════════════════════════
const SHIFT_CODE = `function reverseBits(n) {
    let res = 0;
    for (let i = 0; i < 32; i++) {
        res = res * 2 + (n & 1);
        n = n >>> 1;
    }
    return res;
}`;

const bitByBit: SolutionSource = {
  name: 'Bit by bit',
  approach:
    'Each round, take n\'s lowest bit (n & 1) and append it to res on the right (res · 2 + bit). Then shift n right. ' +
    'n\'s first bit read ends up as res\'s highest bit after 32 rounds. res · 2 is used instead of << so the result stays unsigned.',
  complexity: { time: 'O(32)', space: 'O(1)' },
  functionName: 'reverseBits',
  code: SHIFT_CODE,
  python: {
    functionName: 'reverse_bits',
    approach:
      'Each round, take n\'s lowest bit (n & 1) and append it to res on the right: shift res left, then put the bit in with |. Then shift n right. ' +
      'n\'s first bit read ends up as res\'s highest bit after 32 rounds. ' +
      'Python ints have no fixed size, so res never turns negative. After exactly 32 rounds it has at most 32 bits, so it needs no mask.',
    code: `def reverse_bits(n: int) -> int:
    res = 0
    for i in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res`,
    lines: [1, 2, 3, 4, 5, 7],
    watch: ['i', 'n & 1', 'res'],
    iterationColumns: ['i', 'res'],
  },
  watch: ['i', 'n & 1', 'res'],
  iterationColumns: ['i', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const n = v.n as number;
    const taking = ctx.line === lineOf(SHIFT_CODE, 'res = res * 2');
    let message: Visual['message'];
    if (taking) message = { text: `n's lowest bit is ${n & 1}: append it to res`, tone: 'info' };
    return visual(ctx, [bitsRow('n-bits', n, 'n (shifting right)', 32, taking ? 0 : undefined, 'n & 1'), bitsRow('res-bits', v.res as number, 'res (growing from the right)', 32, taking ? 0 : undefined, 'new bit')], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const reverseBits = defineProblem({
  id: 'reverse-bits',
  title: 'Reverse Bits',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  url: 'https://neetcode.io/problems/reverse-bits',
  description: 'You are given a 32-bit unsigned integer n. Reverse its bits and return the result as an unsigned integer.',
  solutions: [asString, bitByBit],
});
