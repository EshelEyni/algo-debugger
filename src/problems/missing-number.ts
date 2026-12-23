import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Missing Number (NeetCode 150 · Bit Manipulation)
 * nums holds n different numbers from 0..n. Exactly one is missing. Find it.
 *
 * Two solutions:
 * - Sort:  after sorting, nums[i] should equal i; the first place where it does not is the missing number (O(n log n))
 * - XOR:   XOR every index 0..n and every number; each present number cancels its index, leaving the missing one (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3]], expected: 0 },
  { name: 'Example 2', args: [[0, 2]], expected: 1 },
  { name: 'The last one is missing', args: [[1, 0]], expected: 2 },
];

// ════════════════════════════ Solution 1: Sort ════════════════════════════
const SORT_CODE = `function missingNumber(nums) {
    const sorted = [...nums].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
        if (sorted[i] !== i) {
            return i;
        }
    }
    return sorted.length;
}`;

const sort: SolutionSource = {
  name: 'Sort',
  approach: 'Sort the numbers. Then index i should hold i. The first index that does not is the missing number. If all match, n is missing.',
  complexity: { time: 'O(n log n)', space: 'O(n) for the sorted copy' },
  functionName: 'missingNumber',
  code: SORT_CODE,
  python: {
    functionName: 'missing_number',
    code: `def missing_number(nums: list[int]) -> int:
    sorted_nums = sorted(nums)
    for i, num in enumerate(sorted_nums):
        if num != i:
            return i
    return len(sorted_nums)`,
    lines: [1, 2, 3, 4, 5, 8],
    vars: { sorted_nums: 'sorted' },
    watch: ['i', 'num'],
    iterationColumns: ['i', 'num'],
  },
  watch: ['i', 'sorted[i]'],
  iterationColumns: ['i', 'sorted[i]'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = v.sorted as number[] | undefined;
    const i = v.i as number | undefined;
    let a;
    let message: Visual['message'];
    if (sorted) {
      a = array('sorted', sorted, 'sorted (index i should hold i)');
      const inI = i !== undefined && i < sorted.length;
      pointer(a, 'i', inI ? i : undefined, 'blue');
      if (inI && ctx.line === lineOf(SORT_CODE, 'if (sorted[i] !== i)') && ctx.kind === 'test') {
        mark(a, [[i, ctx.cond ? 'mismatch' : 'match']]);
        lift(a, i);
        message = ctx.cond ? { text: `Index ${i} holds ${sorted[i]}: ${i} is missing`, tone: 'danger' } : { text: `Index ${i} holds ${i}`, tone: 'info' };
      }
    }
    if (ctx.line === lineOf(SORT_CODE, 'return sorted.length')) message = { text: `0..${sorted!.length - 1} are all there: ${sorted!.length} is missing`, tone: 'danger' };
    return visual(ctx, [array('nums', v.nums as Value[]), a], message);
  },
};

// ════════════════════════════ Solution 2: XOR ════════════════════════════
const XOR_CODE = `function missingNumber(nums) {
    let res = nums.length;
    for (let i = 0; i < nums.length; i++) {
        res ^= i ^ nums[i];
    }
    return res;
}`;

const xor: SolutionSource = {
  name: 'XOR',
  approach:
    'XOR together every number 0..n (the indexes 0..n-1, plus n as the start value) and every number in nums. ' +
    'Each number that is present appears twice and cancels (x ^ x = 0). Only the missing number appears once, so it is what is left.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'missingNumber',
  code: XOR_CODE,
  python: {
    functionName: 'missing_number',
    code: `def missing_number(nums: list[int]) -> int:
    res = len(nums)
    for i, num in enumerate(nums):
        res ^= i ^ num
    return res`,
    lines: [1, 2, 3, 4, 6],
    watch: ['i', 'num', 'res'],
    iterationColumns: ['i', 'res'],
  },
  watch: ['i', 'nums[i]', 'res'],
  iterationColumns: ['i', 'res'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const i = v.i as number | undefined;
    const a = array('nums', nums);
    const inI = i !== undefined && i < nums.length;
    pointer(a, 'i', inI ? i : undefined, 'blue');
    lift(a, inI ? i : undefined);
    let message: Visual['message'];
    if (ctx.line === lineOf(XOR_CODE, 'res ^= i ^ nums[i]')) message = { text: `${v.res} ^ ${i} ^ ${nums[i!]} = ${(v.res as number) ^ i! ^ nums[i!]}`, tone: 'info' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const missingNumber = defineProblem({
  id: 'missing-number',
  title: 'Missing Number',
  difficulty: 'Easy',
  category: 'Bit Manipulation',
  url: 'https://neetcode.io/problems/missing-number',
  description: 'You are given an array nums of n different integers from the range [0, n]. Return the one number in the range that is missing.',
  solutions: [sort, xor],
});
