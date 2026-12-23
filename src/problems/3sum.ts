import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem, occurrenceIds } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * 3Sum (NeetCode 150 · Two Pointers)
 * Two solutions. Both sort first, so equal numbers sit side by side:
 * - Brute force:  try every triplet, and use a Set of keys to drop repeated triplets (O(n³))
 * - Two pointers: fix nums[i], then find pairs that sum to -nums[i] with l and r (O(n²))
 *
 * Any order of triplets is a correct answer. Both solutions find them in the same order,
 * so `expected` lists them in that order.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
  { name: 'Example 2', args: [[0, 1, 1]], expected: [] },
  { name: 'Example 3', args: [[0, 0, 0]], expected: [[0, 0, 0]] },
  { name: 'Repeated pairs', args: [[-2, 0, 0, 2, 2]], expected: [[-2, 0, 2]] },
];

/** nums, with ids that follow the values, so the cells slide when the sort runs. */
const numsArray = (nums: number[]) => ({ ...array('nums', nums), ids: occurrenceIds(nums) });
const resArray = (res: Value[] | undefined) => (res ? array('res', res) : undefined);

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Sort, then try every triplet i < j < k. When the three numbers sum to 0, make a key like "-1,0,1". ' +
    'The array is sorted, so the same three numbers always give the same key. A Set of keys skips repeats.',
  complexity: { time: 'O(n³)', space: 'O(m) for m triplets' },
  functionName: 'threeSum',
  code: `function threeSum(nums) {
    nums.sort((a, b) => a - b);
    const seen = new Set();
    const res = [];
    for (let i = 0; i < nums.length; i++) {
        for (let j = i + 1; j < nums.length; j++) {
            for (let k = j + 1; k < nums.length; k++) {
                if (nums[i] + nums[j] + nums[k] === 0) {
                    const key = nums[i] + ',' + nums[j] + ',' + nums[k];
                    if (!seen.has(key)) {
                        seen.add(key);
                        res.push([nums[i], nums[j], nums[k]]);
                    }
                }
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'three_sum',
    approach:
      'Sort, then try every triplet i < j < k. When the three numbers sum to 0, make a tuple of them, like (-1, 0, 1). ' +
      'The list is sorted, so the same three numbers always give the same tuple. A set of these keys skips repeats. ' +
      'A list cannot go into a set, because it can change. A tuple can.',
    code: `def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    seen = set()
    res = []
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            for k in range(j + 1, len(nums)):
                if nums[i] + nums[j] + nums[k] == 0:
                    key = (nums[i], nums[j], nums[k])
                    if key not in seen:
                        seen.add(key)
                        res.append(list(key))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 18],
    watch: ['nums[i] + nums[j] + nums[k]', 'key', 'seen'],
    iterationColumns: ['i', 'nums[i]', 'len(res)'],
  },
  watch: ['nums[i] + nums[j] + nums[k]', 'key', 'seen'],
  iterationColumns: ['i', 'nums[i]', 'res.length'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const k = ctx.vars.k as number | undefined;
    const a = numsArray(nums);
    pointer(a, 'i', i, 'blue');
    pointer(a, 'j', j, 'orange');
    pointer(a, 'k', k, 'green');
    let message: Visual['message'];
    if (ctx.line === 2) message = { text: 'Sorting…', tone: 'info' };
    if (i !== undefined && j !== undefined && k !== undefined && k < nums.length && ctx.line >= 8 && ctx.line <= 12) {
      const sum = nums[i] + nums[j] + nums[k];
      const state = sum === 0 ? 'match' : 'compare';
      mark(a, [
        [i, state],
        [j, state],
        [k, state],
      ]);
      lift(a, i, j, k);
      if (ctx.line === 8) message = { text: `${nums[i]} + ${nums[j]} + ${nums[k]} = ${sum}`, tone: sum === 0 ? 'success' : 'info' };
      if (ctx.line === 10 && ctx.kind === 'test' && !ctx.cond) message = { text: 'Already found: skip', tone: 'warning' };
    }
    return visual(ctx, [a, resArray(ctx.vars.res as Value[] | undefined)], message);
  },
};

// ════════════════════════════ Solution 2: Two pointers ════════════════════════════
const twoPointers: SolutionSource = {
  name: 'Two pointers',
  approach:
    'Sort. Fix the first number nums[i]. Now find pairs to its right that sum to -nums[i], with two pointers like Two Sum II: ' +
    'a sum above 0 moves r left, a sum below 0 moves l right. Skip a nums[i] equal to the one before it, and after a match ' +
    'skip equal values of l, so no triplet repeats. Once nums[i] > 0, no triplet can sum to 0.',
  complexity: { time: 'O(n²)', space: 'O(1) extra, besides sorting and the output' },
  functionName: 'threeSum',
  code: `function threeSum(nums) {
    nums.sort((a, b) => a - b);
    const res = [];
    for (let i = 0; i < nums.length - 2; i++) {
        if (nums[i] > 0) {
            break;
        }
        if (i > 0 && nums[i] === nums[i - 1]) {
            continue;
        }
        let l = i + 1;
        let r = nums.length - 1;
        while (l < r) {
            const sum = nums[i] + nums[l] + nums[r];
            if (sum > 0) {
                r--;
            } else if (sum < 0) {
                l++;
            } else {
                res.push([nums[i], nums[l], nums[r]]);
                l++;
                r--;
                while (l < r && nums[l] === nums[l - 1]) {
                    l++;
                }
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'three_sum',
    code: `def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l = i + 1
        r = len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total > 0:
                r -= 1
            elif total < 0:
                l += 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 29],
    vars: { total: 'sum' },
    watch: ['nums[i]', 'nums[l]', 'nums[r]', 'total'],
    iterationColumns: ['i', 'nums[i]', 'len(res)'],
  },
  watch: ['nums[i]', 'nums[l]', 'nums[r]', 'sum'],
  iterationColumns: ['i', 'nums[i]', 'res.length'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const i = ctx.vars.i as number | undefined;
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const sum = ctx.vars.sum as number | undefined;
    const a = numsArray(nums);
    pointer(a, 'i', i, 'blue');
    let message: Visual['message'];
    if (ctx.line === 2) message = { text: 'Sorting…', tone: 'info' };
    if (i !== undefined && i < nums.length) {
      mark(a, [...range(0, i, 'done'), [i, 'active']]);
      if (ctx.line === 8 && ctx.kind === 'test' && ctx.cond) message = { text: `${nums[i]} again: skip`, tone: 'warning' };
      if (ctx.line === 5 && ctx.kind === 'test' && ctx.cond) message = { text: `${nums[i]} > 0: no more triplets`, tone: 'info' };
      // l and r belong to the current i only after line 11 runs.
      if (l !== undefined && r !== undefined && ctx.line >= 12) {
        pointer(a, 'l', l, 'orange');
        pointer(a, 'r', r, 'green');
        mark(a, [...range(i + 1, l, 'dim'), ...range(r + 1, nums.length, 'dim')]);
        if (sum !== undefined && ctx.line >= 15 && ctx.line <= 20 && l < r) {
          const state = sum === 0 ? 'match' : 'compare';
          mark(a, [
            [i, state],
            [l, state],
            [r, state],
          ]);
          lift(a, i, l, r);
          if (ctx.line === 15) {
            message =
              sum === 0
                ? { text: `${nums[i]} + ${nums[l]} + ${nums[r]} = 0`, tone: 'success' }
                : { text: `The sum is ${sum}: ${sum > 0 ? 'too big, move r left' : 'too small, move l right'}`, tone: 'info' };
          }
        }
      }
    }
    return visual(ctx, [a, resArray(ctx.vars.res as Value[] | undefined)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const threeSum = defineProblem({
  id: '3sum',
  title: '3Sum',
  difficulty: 'Medium',
  category: 'Two Pointers',
  url: 'https://neetcode.io/problems/three-integer-sum',
  description:
    'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] where nums[i] + nums[j] + nums[k] == 0, ' +
    'and the indices i, j and k are all distinct. The output should not contain any duplicate triplets. ' +
    'You may return the output and the triplets in any order.',
  solutions: [bruteForce, twoPointers],
});
