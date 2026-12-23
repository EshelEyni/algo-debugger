import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { bitsRow, widthFor } from './bits';
import { lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Single Number (NeetCode 150 · Bit Manipulation)
 * Every number appears twice except one. Find it.
 *
 * Two solutions:
 * - Seen set: add a number the first time, remove it the second; the one left is the answer (O(n) space)
 * - XOR:      x ^ x = 0 and x ^ 0 = x, so XOR-ing everything cancels the pairs (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[3, 2, 3]], expected: 2 },
  { name: 'Example 2', args: [[7, 6, 6, 7, 8]], expected: 8 },
];

// ════════════════════════════ Solution 1: Seen set ════════════════════════════
const SET_CODE = `function singleNumber(nums) {
    const seen = new Set();
    for (const x of nums) {
        if (seen.has(x)) {
            seen.delete(x);
        } else {
            seen.add(x);
        }
    }
    return [...seen][0];
}`;

const seenSet: SolutionSource = {
  name: 'Seen set',
  approach: 'Walk the numbers. The first time a number appears, add it to a set. The second time, remove it. Only the single number stays.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'singleNumber',
  code: SET_CODE,
  python: {
    functionName: 'single_number',
    approach:
      'Walk the numbers. The first time a number appears, add it to a set. The second time, remove it. Only the single number stays. ' +
      'pop() takes it out of the set and returns it.',
    code: `def single_number(nums: list[int]) -> int:
    seen = set()
    for x in nums:
        if x in seen:
            seen.remove(x)
        else:
            seen.add(x)
    return seen.pop()`,
    lines: [1, 2, 3, 4, 5, 6, 7, 10],
    watch: ['x', 'seen'],
    iterationColumns: ['x', 'seen'],
  },
  watch: ['x', 'seen'],
  iterationColumns: ['x', 'seen'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const k = ctx.loop?.line === lineOf(SET_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const nums = array('nums', v.nums as Value[]);
    pointer(nums, 'x', k, 'blue');
    lift(nums, k);
    const seen = v.seen as Set<Value> | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(SET_CODE, 'if (seen.has(x))') && ctx.kind === 'test') message = ctx.cond ? { text: `${v.x} was seen before: its pair is complete, remove it`, tone: 'success' } : { text: `${v.x} is new: add it`, tone: 'info' };
    return visual(ctx, [nums, seen ? array('seen-values', [...seen], 'seen (waiting for a pair)') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: XOR ════════════════════════════
const XOR_CODE = `function singleNumber(nums) {
    let res = 0;
    for (const x of nums) {
        res ^= x;
    }
    return res;
}`;

const xor: SolutionSource = {
  name: 'XOR',
  approach:
    'XOR flips the bits of res where x has a 1. A number XOR-ed twice flips the same bits twice, so it cancels out (x ^ x = 0). ' +
    'The order does not matter. After all numbers, only the single one is left in res.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'singleNumber',
  code: XOR_CODE,
  python: {
    functionName: 'single_number',
    code: `def single_number(nums: list[int]) -> int:
    res = 0
    for x in nums:
        res ^= x
    return res`,
    lines: [1, 2, 3, 4, 6],
    watch: ['x', 'res'],
    iterationColumns: ['x', 'res'],
  },
  watch: ['x', 'res'],
  iterationColumns: ['x', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const numbers = v.nums as number[];
    const k = ctx.loop?.line === lineOf(XOR_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const nums = array('nums', numbers);
    pointer(nums, 'x', k, 'blue');
    lift(nums, k);
    if (k !== undefined) mark(nums, numbers.map((_, idx) => [idx, idx < k ? 'done' : idx === k ? 'active' : 'compare'] as [number, 'done' | 'active' | 'compare']));
    const w = widthFor(...numbers);
    const items = [nums, bitsRow('res-bits', v.res as number, `res = ${v.res} in binary`, w)];
    let message: Visual['message'];
    if (ctx.line === lineOf(XOR_CODE, 'res ^= x')) {
      items.push(bitsRow('x-bits', v.x as number, `x = ${v.x} (its 1 bits flip res)`, w));
      message = { text: `${v.res} ^ ${v.x} = ${(v.res as number) ^ (v.x as number)}`, tone: 'info' };
    }
    return visual(ctx, items, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const singleNumber = defineProblem({
  id: 'single-number',
  title: 'Single Number',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  url: 'https://neetcode.io/problems/single-number',
  description:
    'You are given a non-empty array of integers nums. Every number appears twice except one, which appears once. Return that number. ' +
    'Aim for O(n) time and O(1) extra space.',
  solutions: [seenSet, xor],
});
