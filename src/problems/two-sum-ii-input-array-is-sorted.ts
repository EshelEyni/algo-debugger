import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, upTo, visual } from './draw';

/*
 * Two Sum II - Input Array Is Sorted (NeetCode 150 · Two Pointers)
 * The array is sorted, and the answer uses 1-based indexes. Two solutions:
 * - Binary search: for each number, binary-search its partner to the right (O(n log n))
 * - Two pointers:  start at both ends; a small sum moves l right, a big sum moves r left (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3, 4], 3], expected: [1, 2] },
  { name: 'Negatives', args: [[-5, -3, 0, 2, 4, 6, 8], 5], expected: [2, 7] },
  { name: 'Pair at the ends', args: [[2, 3, 4], 6], expected: [1, 3] },
];

// ════════════════════════════ Solution 1: Binary search ════════════════════════════
const binarySearch: SolutionSource = {
  name: 'Binary search',
  approach:
    'For each index i, the partner must be need = target - numbers[i]. The array is sorted, ' +
    'so binary-search for need in the part right of i: look at the middle, and drop the half that cannot hold it. ' +
    'Remember the answer is 1-based, so return [i + 1, mid + 1].',
  complexity: { time: 'O(n log n)', space: 'O(1)' },
  functionName: 'twoSum',
  code: `function twoSum(numbers, target) {
    for (let i = 0; i < numbers.length; i++) {
        const need = target - numbers[i];
        let lo = i + 1;
        let hi = numbers.length - 1;
        while (lo <= hi) {
            const mid = Math.floor((lo + hi) / 2);
            if (numbers[mid] === need) {
                return [i + 1, mid + 1];
            }
            if (numbers[mid] < need) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
        }
    }
    return [];
}`,
  python: {
    functionName: 'two_sum',
    code: `def two_sum(numbers: list[int], target: int) -> list[int]:
    for i in range(len(numbers)):
        need = target - numbers[i]
        lo = i + 1
        hi = len(numbers) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if numbers[mid] == need:
                return [i + 1, mid + 1]
            if numbers[mid] < need:
                lo = mid + 1
            else:
                hi = mid - 1
    return []`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 18],
    watch: ['need', 'numbers[mid]', 'lo', 'hi'],
    iterationColumns: ['i', 'numbers[i]', 'need'],
  },
  watch: ['need', 'numbers[mid]', 'lo', 'hi'],
  iterationColumns: ['i', 'numbers[i]', 'need'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.numbers as number[];
    const i = ctx.vars.i as number | undefined;
    const lo = ctx.vars.lo as number | undefined;
    const hi = ctx.vars.hi as number | undefined;
    const mid = ctx.vars.mid as number | undefined;
    const need = ctx.vars.need as number | undefined;
    const a = array('numbers', nums);
    pointer(a, 'i', i, 'blue');
    let message: Visual['message'];
    if (i !== undefined && i < nums.length) {
      mark(a, [[i, 'active']]);
      if (lo !== undefined && hi !== undefined) {
        pointer(a, 'lo', lo, 'green');
        pointer(a, 'hi', hi, 'pink');
        // Outside lo..hi is ruled out. Inside is still possible.
        mark(a, [...range(0, i, 'done'), ...range(i + 1, lo, 'dim'), ...range(hi + 1, nums.length, 'dim')]);
        if (mid !== undefined && mid >= lo && mid <= hi && ctx.line >= 8) {
          pointer(a, 'mid', mid, 'purple');
          const found = nums[mid] === need;
          mark(a, [[mid, found ? 'match' : 'compare']]);
          if (found) mark(a, [[i, 'match']]);
          lift(a, mid);
          if (ctx.line === 8) message = { text: `numbers[mid] = ${nums[mid]}, need ${need}`, tone: found ? 'success' : 'info' };
        }
      }
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Two pointers ════════════════════════════
const twoPointers: SolutionSource = {
  name: 'Two pointers',
  approach:
    'Start with l at the smallest number and r at the largest. If the sum is too small, only a bigger left number can help, so move l right. ' +
    'If the sum is too big, move r left. Each step rules out one number, so one pass finds the pair.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'twoSum',
  code: `function twoSum(numbers, target) {
    let l = 0;
    let r = numbers.length - 1;
    while (l < r) {
        const sum = numbers[l] + numbers[r];
        if (sum === target) {
            return [l + 1, r + 1];
        }
        if (sum < target) {
            l++;
        } else {
            r--;
        }
    }
    return [];
}`,
  python: {
    functionName: 'two_sum',
    code: `def two_sum(numbers: list[int], target: int) -> list[int]:
    l = 0
    r = len(numbers) - 1
    while l < r:
        total = numbers[l] + numbers[r]
        if total == target:
            return [l + 1, r + 1]
        if total < target:
            l += 1
        else:
            r -= 1
    return []`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 15],
    vars: { total: 'sum' },
    watch: ['numbers[l]', 'numbers[r]', 'total', 'target'],
    iterationColumns: ['l', 'r', 'total'],
  },
  watch: ['numbers[l]', 'numbers[r]', 'sum', 'target'],
  iterationColumns: ['l', 'r', 'sum'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.numbers as number[];
    const target = ctx.vars.target as number;
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const sum = ctx.vars.sum as number | undefined;
    const a = array('numbers', nums);
    pointer(a, 'l', l, 'blue');
    pointer(a, 'r', r, 'orange');
    let message: Visual['message'];
    if (l !== undefined && r !== undefined) {
      mark(a, [...upTo(l, 'done'), ...range(r + 1, nums.length, 'done')]);
      if (sum !== undefined && ctx.line >= 6 && ctx.line <= 12) {
        const state = sum === target ? 'match' : 'compare';
        mark(a, [
          [l, state],
          [r, state],
        ]);
        lift(a, l, r);
        if (ctx.kind === 'test') {
          message =
            sum === target
              ? { text: `${nums[l]} + ${nums[r]} = ${target}`, tone: 'success' }
              : { text: `${nums[l]} + ${nums[r]} = ${sum}, ${sum < target ? 'too small: move l right' : 'too big: move r left'}`, tone: 'info' };
        }
      }
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const twoSumII = defineProblem({
  id: 'two-sum-ii-input-array-is-sorted',
  title: 'Two Sum II - Input Array Is Sorted',
  difficulty: 'Medium',
  category: 'Two Pointers',
  url: 'https://neetcode.io/problems/two-integer-sum-ii',
  description:
    'Given an array of integers numbers that is sorted in non-decreasing order, return the indices (1-indexed) of two numbers, ' +
    '[index1, index2], such that they add up to target, with index1 < index2. There is exactly one solution, ' +
    'and you may not use the same element twice. Your solution must use O(1) additional space.',
  solutions: [binarySearch, twoPointers],
});
