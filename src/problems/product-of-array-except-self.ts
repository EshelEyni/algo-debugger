import type { ArrayVisual, CellState, SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';

/*
 * Product of Array Except Self (NeetCode 150 · Arrays & Hashing)
 * Two solutions, both without division. The product of all numbers except nums[i] is
 * (the product of everything left of i) × (the product of everything right of i).
 * - Prefix and suffix arrays: store both products in two arrays, then multiply them
 * - Output array only:        store the left products in res, then multiply in the right products on the way back
 *
 * Note: in JavaScript, -1 * 0 is -0. Example 2 really produces -0 in some cells.
 * The app shows it as -0, like Chrome does. -0 === 0 is true, so it still equals the expected 0.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 4, 6]], expected: [48, 24, 12, 8] },
  { name: 'Example 2', args: [[-1, 0, 1, 2, 3]], expected: [0, -6, 0, 0, 0] },
];

const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));
const range = (from: number, to: number, state: CellState): [number, CellState][] =>
  Array.from({ length: Math.max(to - from, 0) }, (_, k) => [from + k, state]);

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${JSON.stringify(ctx.returned)}`, tone: 'success' };
}

/** Which way the loop at this step walks: 'left' (left to right) or 'right' (right to left). */
type Pass = 'left' | 'right' | undefined;

/** nums, with pointer i. Going left to right, the cells left of i are in the product; going back, the cells right of i. */
function numsVisual(ctx: StepContext, pass: Pass): ArrayVisual {
  const nums = ctx.vars.nums as number[];
  const i = ctx.vars.i as number | undefined;
  const arr: ArrayVisual = { id: 'nums', label: 'nums', values: nums };
  if (i !== undefined && pass) {
    arr.pointers = [{ name: 'i', index: i, color: 'blue' }];
    const inside = i >= 0 && i < nums.length;
    const list = pass === 'left' ? range(0, Math.min(i, nums.length), 'compare') : range(Math.max(i + 1, 0), nums.length, 'compare');
    if (inside) list.push([i, 'active']);
    arr.cells = cells(list);
    if (inside) arr.lifted = [i];
  }
  return arr;
}

/** An output-like array with pointer i. The cell at i is the one written on this step. */
function outVisual(id: string, values: number[], i: number | undefined, written: boolean): ArrayVisual {
  const arr: ArrayVisual = { id, label: id, values };
  if (i !== undefined && i >= 0 && i < values.length) {
    arr.pointers = [{ name: 'i', index: i, color: 'blue' }];
    if (written) {
      arr.cells = cells([[i, 'match']]);
      arr.lifted = [i];
    }
  }
  return arr;
}

// ════════════════════════════ Solution 1: Prefix and suffix arrays ════════════════════════════
const prefixSuffix: SolutionSource = {
  name: 'Prefix and suffix',
  approach:
    'prefix[i] is the product of all numbers left of i. suffix[i] is the product of all numbers right of i. ' +
    'Fill prefix from left to right: prefix[i] = prefix[i - 1] * nums[i - 1]. Fill suffix the same way from right to left. ' +
    'Then res[i] = prefix[i] * suffix[i]. Three passes, no division.',
  complexity: { time: 'O(n)', space: 'O(n) for prefix and suffix' },
  functionName: 'productExceptSelf',
  code: `function productExceptSelf(nums) {
    const n = nums.length;
    const prefix = new Array(n).fill(1);
    const suffix = new Array(n).fill(1);
    for (let i = 1; i < n; i++) {
        prefix[i] = prefix[i - 1] * nums[i - 1];
    }
    for (let i = n - 2; i >= 0; i--) {
        suffix[i] = suffix[i + 1] * nums[i + 1];
    }
    const res = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
        res[i] = prefix[i] * suffix[i];
    }
    return res;
}`,
  python: {
    functionName: 'product_except_self',
    code: `def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    prefix = [1] * n
    suffix = [1] * n
    for i in range(1, n):
        prefix[i] = prefix[i - 1] * nums[i - 1]
    for i in range(n - 2, -1, -1):
        suffix[i] = suffix[i + 1] * nums[i + 1]
    res = [0] * n
    for i in range(n):
        res[i] = prefix[i] * suffix[i]
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13, 15],
    watch: ['nums[i]', 'prefix[i]', 'suffix[i]', 'res[i]'],
    iterationColumns: ['i', 'prefix[i]', 'suffix[i]'],
  },
  watch: ['nums[i]', 'prefix[i]', 'suffix[i]', 'res[i]'],
  iterationColumns: ['i', 'prefix[i]', 'suffix[i]'],
  cases: CASES,
  visualize(ctx) {
    const i = ctx.vars.i as number | undefined;
    const loopLine = ctx.loop?.line;
    const pass: Pass = loopLine === 5 ? 'left' : loopLine === 8 ? 'right' : undefined;
    const arrays: ArrayVisual[] = [numsVisual(ctx, pass)];
    const prefix = ctx.vars.prefix as number[] | undefined;
    const suffix = ctx.vars.suffix as number[] | undefined;
    const res = ctx.vars.res as number[] | undefined;
    const iIn = (line: number) => (loopLine === line ? i : undefined);
    if (prefix) arrays.push(outVisual('prefix', prefix, iIn(5) ?? iIn(12), ctx.line === 6 || ctx.line === 13));
    if (suffix) arrays.push(outVisual('suffix', suffix, iIn(8) ?? iIn(12), ctx.line === 9 || ctx.line === 13));
    if (res) arrays.push(outVisual('res', res, iIn(12), ctx.line === 13));
    let message: Visual['message'];
    if (ctx.line === 13 && i !== undefined && prefix && suffix) {
      message = { text: `res[${i}] = ${prefix[i]} × ${suffix[i]}`, tone: 'info' };
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════ Solution 2: Output array only ════════════════════════════
const outputOnly: SolutionSource = {
  name: 'Output array only',
  approach:
    'Skip the two extra arrays. Going left to right, write the product of everything left of i into res[i], ' +
    'and keep that running product in one variable, prefix. Then go right to left with a running suffix, ' +
    'and multiply it into res[i]. Only the output array is used.',
  complexity: { time: 'O(n)', space: 'O(1) extra (the output does not count)' },
  functionName: 'productExceptSelf',
  code: `function productExceptSelf(nums) {
    const n = nums.length;
    const res = new Array(n).fill(1);
    let prefix = 1;
    for (let i = 0; i < n; i++) {
        res[i] = prefix;
        prefix *= nums[i];
    }
    let suffix = 1;
    for (let i = n - 1; i >= 0; i--) {
        res[i] *= suffix;
        suffix *= nums[i];
    }
    return res;
}`,
  python: {
    functionName: 'product_except_self',
    code: `def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    res = [1] * n
    prefix = 1
    for i in range(n):
        res[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        res[i] *= suffix
        suffix *= nums[i]
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14],
    watch: ['nums[i]', 'prefix', 'suffix', 'res[i]'],
    iterationColumns: ['i', 'nums[i]', 'prefix', 'suffix'],
  },
  watch: ['nums[i]', 'prefix', 'suffix', 'res[i]'],
  iterationColumns: ['i', 'nums[i]', 'prefix', 'suffix'],
  cases: CASES,
  visualize(ctx) {
    const i = ctx.vars.i as number | undefined;
    const loopLine = ctx.loop?.line;
    const pass: Pass = loopLine === 5 ? 'left' : loopLine === 10 ? 'right' : undefined;
    const arrays: ArrayVisual[] = [numsVisual(ctx, pass)];
    const res = ctx.vars.res as number[] | undefined;
    if (res) arrays.push(outVisual('res', res, pass ? i : undefined, ctx.line === 6 || ctx.line === 11));
    let message: Visual['message'];
    if (ctx.line === 6) message = { text: `res[${i}] = prefix = ${ctx.vars.prefix}`, tone: 'info' };
    if (ctx.line === 11 && res && i !== undefined) message = { text: `res[${i}] = ${res[i]} × suffix ${ctx.vars.suffix}`, tone: 'info' };
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const productOfArrayExceptSelf = defineProblem({
  id: 'product-of-array-except-self',
  title: 'Product of Array Except Self',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/products-of-array-discluding-self',
  description:
    'Given an integer array nums, return an array output where output[i] is the product of all the elements of nums ' +
    'except nums[i]. Each product fits in a 32-bit integer. Follow-up: solve it in O(n) time without using division.',
  solutions: [prefixSuffix, outputOnly],
});
