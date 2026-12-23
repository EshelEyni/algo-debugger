import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, mark, range, searchRange, visual } from './draw';

/*
 * Search in Rotated Sorted Array (NeetCode 150 · Binary Search)
 * A sorted array was rotated, e.g. [3,4,5,6,1,2]. Find the index of target. Two solutions:
 * - Find the pivot, then search: binary-search the minimum (the pivot), then binary-search the sorted part that can hold target
 * - One binary search:           at each m, one half is sorted; check if target is in that half
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[3, 4, 5, 6, 1, 2], 1], expected: 4 },
  { name: 'Example 2', args: [[3, 5, 6, 0, 1, 2], 4], expected: -1 },
  { name: 'Not rotated', args: [[1, 2, 3, 4, 5], 2], expected: 1 },
];

// ════════════════════════════ Solution 1: Find the pivot, then search ════════════════════════════
const pivotThenSearch: SolutionSource = {
  name: 'Pivot, then search',
  approach:
    'First find the pivot, the index of the smallest number, with the binary search from Find Minimum. ' +
    'The pivot splits the array into two sorted parts: pivot..end and 0..pivot-1. ' +
    'If target is between nums[pivot] and the last number, search the right part, otherwise the left part. ' +
    'That second search is a normal binary search. Two O(log n) searches.',
  complexity: { time: 'O(log n)', space: 'O(1)' },
  functionName: 'search',
  code: `function search(nums, target) {
    let l = 0;
    let r = nums.length - 1;
    while (l < r) {
        const m = Math.floor((l + r) / 2);
        if (nums[m] > nums[r]) {
            l = m + 1;
        } else {
            r = m;
        }
    }
    const pivot = l;
    if (target >= nums[pivot] && target <= nums[nums.length - 1]) {
        l = pivot;
        r = nums.length - 1;
    } else {
        l = 0;
        r = pivot - 1;
    }
    while (l <= r) {
        const m = Math.floor((l + r) / 2);
        if (nums[m] === target) {
            return m;
        }
        if (nums[m] < target) {
            l = m + 1;
        } else {
            r = m - 1;
        }
    }
    return -1;
}`,
  python: {
    functionName: 'search',
    code: `def search(nums: list[int], target: int) -> int:
    l = 0
    r = len(nums) - 1
    while l < r:
        m = (l + r) // 2
        if nums[m] > nums[r]:
            l = m + 1
        else:
            r = m
    pivot = l
    if nums[pivot] <= target <= nums[-1]:
        l = pivot
        r = len(nums) - 1
    else:
        l = 0
        r = pivot - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[m] < target:
            l = m + 1
        else:
            r = m - 1
    return -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 25, 26, 27, 28, 31],
    watch: ['nums[m]', 'pivot', 'target', 'l', 'r'],
    iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  },
  watch: ['nums[m]', 'pivot', 'target', 'l', 'r'],
  iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const inLoop = (ctx.line >= 6 && ctx.line <= 9) || (ctx.line >= 21 && ctx.line <= 28);
    const m = inLoop ? (ctx.vars.m as number | undefined) : undefined;
    const a = searchRange(array('nums', nums), ctx.vars.l as number | undefined, ctx.vars.r as number | undefined, m);
    const pivot = ctx.vars.pivot as number | undefined;
    let message: Visual['message'];
    if (ctx.line <= 11) message = ctx.line >= 4 ? { text: 'Step 1: find the pivot (the minimum)', tone: 'info' } : undefined;
    if (pivot !== undefined) {
      mark(a, [[pivot, 'active']]);
      if (ctx.line === 13 && ctx.kind === 'test') {
        message = ctx.cond ? { text: `Target is in the right part: ${pivot}..${nums.length - 1}`, tone: 'info' } : { text: `Target is in the left part: 0..${pivot - 1}`, tone: 'info' };
      }
    }
    if (ctx.line === 23) mark(a, [[ctx.vars.m as number, 'match']]);
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: One binary search ════════════════════════════
const oneSearch: SolutionSource = {
  name: 'One binary search',
  approach:
    'At any middle m, at least one half is sorted. If nums[l] <= nums[m], the left half l..m is sorted; otherwise the right half m..r is. ' +
    'In the sorted half, a simple range check tells whether target is there. If it is, search that half; if not, search the other one.',
  complexity: { time: 'O(log n)', space: 'O(1)' },
  functionName: 'search',
  code: `function search(nums, target) {
    let l = 0;
    let r = nums.length - 1;
    while (l <= r) {
        const m = Math.floor((l + r) / 2);
        if (nums[m] === target) {
            return m;
        }
        if (nums[l] <= nums[m]) {
            if (target >= nums[l] && target < nums[m]) {
                r = m - 1;
            } else {
                l = m + 1;
            }
        } else {
            if (target > nums[m] && target <= nums[r]) {
                l = m + 1;
            } else {
                r = m - 1;
            }
        }
    }
    return -1;
}`,
  python: {
    functionName: 'search',
    code: `def search(nums: list[int], target: int) -> int:
    l = 0
    r = len(nums) - 1
    while l <= r:
        m = (l + r) // 2
        if nums[m] == target:
            return m
        if nums[l] <= nums[m]:
            if nums[l] <= target < nums[m]:
                r = m - 1
            else:
                l = m + 1
        else:
            if nums[m] < target <= nums[r]:
                l = m + 1
            else:
                r = m - 1
    return -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19, 23],
    watch: ['nums[l] if l < len(nums) else None', 'nums[m]', 'nums[r] if r >= 0 else None', 'target'],
    iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  },
  watch: ['nums[l]', 'nums[m]', 'nums[r]', 'target'],
  iterationColumns: ['l', 'r', 'm', 'nums[m]'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const m = ctx.line >= 6 && ctx.line <= 20 ? (ctx.vars.m as number | undefined) : undefined;
    const a = searchRange(array('nums', nums), l, r, m);
    let message: Visual['message'];
    if (m !== undefined && l !== undefined && r !== undefined) {
      if (ctx.line === 7) mark(a, [[m, 'match']]);
      if (ctx.line === 9 && ctx.kind === 'test') {
        // Show the sorted half.
        mark(a, ctx.cond ? range(l, m, 'active') : range(m + 1, r + 1, 'active'));
        message = { text: ctx.cond ? `${nums[l]} ≤ ${nums[m]}: left half is sorted` : `${nums[l]} > ${nums[m]}: right half is sorted`, tone: 'info' };
      }
      if ((ctx.line === 10 || ctx.line === 16) && ctx.kind === 'test') {
        message = { text: ctx.cond ? 'Target is in the sorted half' : 'Target is in the other half', tone: 'info' };
      }
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const searchInRotatedSortedArray = defineProblem({
  id: 'search-in-rotated-sorted-array',
  title: 'Search in Rotated Sorted Array',
  difficulty: 'Medium',
  category: 'Binary Search',
  url: 'https://neetcode.io/problems/find-target-in-rotated-sorted-array',
  description:
    'You are given an array of length n which was originally sorted in ascending order and has been rotated between 1 and n times. ' +
    'All values are unique. Given the rotated array nums and an integer target, return the index of target within nums, ' +
    'or -1 if it is not present. Can you write a solution that runs in O(log n) time?',
  solutions: [pivotThenSearch, oneSearch],
});
