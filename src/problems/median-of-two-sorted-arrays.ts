import type { ArrayVisual, SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Median of Two Sorted Arrays (NeetCode 150 · Binary Search)
 * Two solutions:
 * - Merge:               merge both arrays like merge sort, then take the middle (O(m + n))
 * - Binary search split: binary-search how many numbers of the shorter array go into the left half (O(log(min(m, n))))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2], [3]], expected: 2 },
  { name: 'Example 2', args: [[1, 3], [2, 4]], expected: 2.5 },
  { name: 'One empty', args: [[], [1, 2, 3, 4]], expected: 2.5 },
  { name: 'Odd total', args: [[1, 3, 8, 9, 15], [7, 11, 18, 19, 21, 25]], expected: 11 },
];

// ════════════════════════════ Solution 1: Merge ════════════════════════════
const merge: SolutionSource = {
  name: 'Merge',
  approach:
    'Walk both arrays with i and j, and always take the smaller front number into merged. ' +
    'merged is sorted, so the median is its middle number, or the average of the two middle numbers when the length is even.',
  complexity: { time: 'O(m + n)', space: 'O(m + n)' },
  functionName: 'findMedianSortedArrays',
  code: `function findMedianSortedArrays(nums1, nums2) {
    const merged = [];
    let i = 0;
    let j = 0;
    while (i < nums1.length || j < nums2.length) {
        if (j >= nums2.length || (i < nums1.length && nums1[i] <= nums2[j])) {
            merged.push(nums1[i]);
            i++;
        } else {
            merged.push(nums2[j]);
            j++;
        }
    }
    const n = merged.length;
    if (n % 2 === 1) {
        return merged[(n - 1) / 2];
    }
    return (merged[n / 2 - 1] + merged[n / 2]) / 2;
}`,
  python: {
    functionName: 'find_median_sorted_arrays',
    code: `def find_median_sorted_arrays(nums1: list[int], nums2: list[int]) -> float:
    merged = []
    i = 0
    j = 0
    while i < len(nums1) or j < len(nums2):
        if j >= len(nums2) or (i < len(nums1) and nums1[i] <= nums2[j]):
            merged.append(nums1[i])
            i += 1
        else:
            merged.append(nums2[j])
            j += 1
    n = len(merged)
    if n % 2 == 1:
        return merged[n // 2]
    return (merged[n // 2 - 1] + merged[n // 2]) / 2`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15, 16, 18],
    watch: ['nums1[i] if i < len(nums1) else None', 'nums2[j] if j < len(nums2) else None', 'merged'],
    iterationColumns: ['i', 'j', 'merged'],
  },
  watch: ['nums1[i]', 'nums2[j]', 'merged'],
  iterationColumns: ['i', 'j', 'merged'],
  cases: CASES,
  visualize(ctx) {
    const nums1 = ctx.vars.nums1 as number[];
    const nums2 = ctx.vars.nums2 as number[];
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const a = array('nums1', nums1);
    const b = array('nums2', nums2);
    if (i !== undefined) {
      pointer(a, 'i', i, 'blue');
      mark(a, range(0, i, 'done'));
      lift(a, i);
    }
    if (j !== undefined) {
      pointer(b, 'j', j, 'orange');
      mark(b, range(0, j, 'done'));
      lift(b, j);
    }
    const merged = ctx.vars.merged as number[] | undefined;
    const m = merged ? array('merged', merged) : undefined;
    let message: Visual['message'];
    if (m && ctx.line >= 15) {
      const n = merged!.length;
      mark(m, n % 2 === 1 ? [[(n - 1) / 2, 'match']] : [[n / 2 - 1, 'match'], [n / 2, 'match']]);
      message = { text: n % 2 === 1 ? 'Odd length: the middle number' : 'Even length: average of the two middle numbers', tone: 'info' };
    }
    return visual(ctx, [a, b, m], message);
  },
};

// ════════════════════════════ Solution 2: Binary search split ════════════════════════════
const split: SolutionSource = {
  name: 'Binary search split',
  approach:
    'Split all numbers into a left half and a right half, with half = ⌈total / 2⌉ numbers on the left. ' +
    'If i numbers come from A (the shorter array), j = half - i come from B. The split is right when every left number is <= every right number: ' +
    'aLeft <= bRight and bLeft <= aRight. If aLeft is too big, take fewer from A (r = i - 1); otherwise take more (l = i + 1). ' +
    'Then the median is the largest left number, or the average with the smallest right number when the total is even.',
  complexity: { time: 'O(log(min(m, n)))', space: 'O(1)' },
  functionName: 'findMedianSortedArrays',
  code: `function findMedianSortedArrays(nums1, nums2) {
    let A = nums1;
    let B = nums2;
    if (A.length > B.length) {
        A = nums2;
        B = nums1;
    }
    const total = A.length + B.length;
    const half = Math.floor((total + 1) / 2);
    let l = 0;
    let r = A.length;
    while (l <= r) {
        const i = Math.floor((l + r) / 2);
        const j = half - i;
        const aLeft = i > 0 ? A[i - 1] : -Infinity;
        const aRight = i < A.length ? A[i] : Infinity;
        const bLeft = j > 0 ? B[j - 1] : -Infinity;
        const bRight = j < B.length ? B[j] : Infinity;
        if (aLeft <= bRight && bLeft <= aRight) {
            if (total % 2 === 1) {
                return Math.max(aLeft, bLeft);
            }
            return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
        }
        if (aLeft > bRight) {
            r = i - 1;
        } else {
            l = i + 1;
        }
    }
    return 0;
}`,
  python: {
    functionName: 'find_median_sorted_arrays',
    approach:
      'Split all numbers into a left half and a right half, with half = ⌈total / 2⌉ numbers on the left. ' +
      'If i numbers come from a (the shorter list), j = half - i come from b. The split is right when every left number is <= every right number: ' +
      'a_left <= b_right and b_left <= a_right. If a_left is too big, take fewer from a (r = i - 1); otherwise take more (l = i + 1). ' +
      'float("-inf") and float("inf") stand in for a side with no numbers. ' +
      'Then the median is the largest left number, or the average with the smallest right number when the total is even.',
    code: `def find_median_sorted_arrays(nums1: list[int], nums2: list[int]) -> float:
    a, b = nums1, nums2
    if len(a) > len(b):
        a, b = b, a
    total = len(a) + len(b)
    half = (total + 1) // 2
    l = 0
    r = len(a)
    while l <= r:
        i = (l + r) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else float("-inf")
        a_right = a[i] if i < len(a) else float("inf")
        b_left = b[j - 1] if j > 0 else float("-inf")
        b_right = b[j] if j < len(b) else float("inf")
        if a_left <= b_right and b_left <= a_right:
            if total % 2 == 1:
                return max(a_left, b_left)
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
        if a_left > b_right:
            r = i - 1
        else:
            l = i + 1
    return 0`,
    lines: [1, 2, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 25, 26, 27, 28, 31],
    vars: { a: 'A', b: 'B', a_left: 'aLeft', a_right: 'aRight', b_left: 'bLeft', b_right: 'bRight' },
    watch: ['a_left', 'a_right', 'b_left', 'b_right'],
    iterationColumns: ['l', 'r', 'i', 'j'],
  },
  watch: ['aLeft', 'aRight', 'bLeft', 'bRight'],
  iterationColumns: ['l', 'r', 'i', 'j'],
  cases: CASES,
  visualize(ctx) {
    const A = ctx.vars.A as number[] | undefined;
    const B = ctx.vars.B as number[] | undefined;
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const arrays: (ArrayVisual | undefined)[] = [];
    let message: Visual['message'];
    if (A && B) {
      const a = array('A', A, 'A (shorter)');
      const b = array('B', B, 'B');
      // Left of the split (first i of A, first j of B) is the left half.
      if (i !== undefined && j !== undefined && ctx.line >= 14 && ctx.line <= 28) {
        pointer(a, 'i', i, 'blue');
        pointer(b, 'j', j, 'orange');
        mark(a, range(0, i, 'active'));
        mark(b, range(0, j, 'active'));
        if (ctx.line >= 19) {
          const aLeft = ctx.vars.aLeft as number;
          const aRight = ctx.vars.aRight as number;
          const bLeft = ctx.vars.bLeft as number;
          const bRight = ctx.vars.bRight as number;
          mark(a, [
            [i - 1, aLeft <= bRight ? 'match' : 'mismatch'],
            [i, bLeft <= aRight ? 'match' : 'mismatch'],
          ]);
          mark(b, [
            [j - 1, bLeft <= aRight ? 'match' : 'mismatch'],
            [j, aLeft <= bRight ? 'match' : 'mismatch'],
          ]);
          lift(a, i - 1, i);
          lift(b, j - 1, j);
          if (ctx.line === 19 && ctx.kind === 'test') {
            message = ctx.cond
              ? { text: 'Every left number ≤ every right number: found the split', tone: 'success' }
              : { text: aLeft > bRight ? `Left of A ${aLeft} > right of B ${bRight}: take fewer from A` : `Left of B ${bLeft} > right of A ${aRight}: take more from A`, tone: 'warning' };
          }
        }
      }
      arrays.push(a, b);
    }
    return visual(ctx, arrays, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const medianOfTwoSortedArrays = defineProblem({
  id: 'median-of-two-sorted-arrays',
  title: 'Median of Two Sorted Arrays',
  difficulty: 'Hard',
  category: 'Binary Search',
  url: 'https://neetcode.io/problems/median-of-two-sorted-arrays',
  description:
    'You are given two integer arrays nums1 and nums2 of size m and n, each sorted in ascending order. ' +
    'Return the median value among all elements of the two arrays. Your solution must run in O(log(m + n)) time.',
  solutions: [merge, split],
});
