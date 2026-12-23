import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf, windowRow } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Maximum Product Subarray (NeetCode 150 · 1-D Dynamic Programming)
 * A negative number turns the smallest product into the largest. So for each end, keep both the largest and
 * the smallest product of a subarray ending there.
 *
 * Two solutions:
 * - Brute force:       the product of every subarray i..j (O(n²))
 * - Track max and min: hi and lo are the largest and smallest products ending at the current number (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, -3, 4]], expected: 4 },
  { name: 'Example 2', args: [[-2, -1]], expected: 2 },
  { name: 'Two negatives apart', args: [[2, -5, 3, -4]], expected: 120 },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function maxProduct(nums) {
    let best = nums[0];
    for (let i = 0; i < nums.length; i++) {
        let product = 1;
        for (let j = i; j < nums.length; j++) {
            product *= nums[j];
            best = Math.max(best, product);
        }
    }
    return best;
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach: 'Try every start i. Walk j forward from i and multiply in nums[j], so product is the product of nums[i..j]. Keep the largest.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'maxProduct',
  code: BRUTE_CODE,
  python: {
    functionName: 'max_product',
    code: `def max_product(nums: list[int]) -> int:
    best = nums[0]
    for i in range(len(nums)):
        product = 1
        for j in range(i, len(nums)):
            product *= nums[j]
            best = max(best, product)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 10],
    watch: ['i', 'j', 'product', 'best'],
    iterationColumns: ['i', 'best'],
  },
  watch: ['i', 'j', 'product', 'best'],
  iterationColumns: ['i', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const a = array('nums', nums);
    const inI = i !== undefined && i < nums.length;
    const inJ = j !== undefined && j < nums.length;
    if (inI && inJ) {
      mark(a, range(i, j + 1, 'compare'));
      lift(a, j);
    }
    pointer(a, 'i', inI ? i : undefined, 'blue');
    pointer(a, 'j', inI && inJ ? j : undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === lineOf(BRUTE_CODE, 'best = Math.max')) message = { text: `Product of ${i}..${j} = ${v.product}`, tone: (v.product as number) > (v.best as number) ? 'success' : 'info' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Track max and min ════════════════════════════
const TRACK_CODE = `function maxProduct(nums) {
    let best = nums[0];
    let hi = 1;
    let lo = 1;
    for (const x of nums) {
        const a = hi * x;
        const b = lo * x;
        hi = Math.max(x, a, b);
        lo = Math.min(x, a, b);
        best = Math.max(best, hi);
    }
    return best;
}`;

const track: SolutionSource = {
  name: 'Track max and min',
  approach:
    'hi is the largest product of a subarray that ends at the current number, and lo the smallest. For the next number x, ' +
    'a subarray ending at x is x alone, or x times one ending just before. So the new hi and lo are the max and min of x, hi · x and lo · x. ' +
    'A negative x swaps their roles, which is why lo is kept. best is the largest hi seen.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'maxProduct',
  code: TRACK_CODE,
  python: {
    functionName: 'max_product',
    code: `def max_product(nums: list[int]) -> int:
    best = nums[0]
    hi = 1
    lo = 1
    for x in nums:
        a = hi * x
        b = lo * x
        hi = max(x, a, b)
        lo = min(x, a, b)
        best = max(best, hi)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12],
    watch: ['x', 'hi', 'lo', 'best'],
    iterationColumns: ['x', 'hi', 'lo', 'best'],
  },
  watch: ['x', 'hi', 'lo', 'best'],
  iterationColumns: ['x', 'hi', 'lo', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const k = ctx.loop?.line === lineOf(TRACK_CODE, 'for (const x') ? ctx.loop.index : undefined;
    const arr = array('nums', nums);
    pointer(arr, 'x', k, 'orange');
    lift(arr, k);
    const L = (t: string) => ctx.line === lineOf(TRACK_CODE, t);
    const active = L('const a') ? 'hi · x' : L('const b') ? 'lo · x' : L('hi = Math.max') ? 'hi' : L('lo = Math.min') ? 'lo' : L('best = Math.max') ? 'best' : undefined;
    const w = windowRow('window', 'products of subarrays ending at x', [['hi · x', v.a], ['lo · x', v.b], ['hi', v.hi], ['lo', v.lo], ['best', v.best]], active);
    let message: Visual['message'];
    if (L('hi = Math.max')) message = { text: `New hi = max(${v.x}, ${v.a}, ${v.b}) = ${Math.max(v.x as number, v.a as number, v.b as number)}`, tone: 'info' };
    if (L('lo = Math.min')) message = { text: `New lo = min(${v.x}, ${v.a}, ${v.b}) = ${Math.min(v.x as number, v.a as number, v.b as number)}`, tone: 'info' };
    if (L('const a') && (v.x as number) < 0) message = { text: `${v.x} is negative: the smallest product so far may become the largest`, tone: 'warning' };
    return visual(ctx, [arr, w], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const maximumProductSubarray = defineProblem({
  id: 'maximum-product-subarray',
  title: 'Maximum Product Subarray',
  difficulty: 'Medium',
  category: '1-D Dynamic Programming',
  url: 'https://neetcode.io/problems/maximum-product-subarray',
  description:
    'You are given an integer array nums. Find the non-empty contiguous subarray with the largest product, and return that product.',
  solutions: [bruteForce, track],
});
