import type { ArrayVisual, CellState, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem, occurrenceIds } from '../engine/runner';

/*
 * Longest Consecutive Sequence (NeetCode 150 · Arrays & Hashing)
 * Two solutions:
 * - Sorting:  sort, then count runs of numbers that go up by 1 (O(n log n))
 * - Hash set: only start counting at a number with no left neighbor (num - 1 not in the Set), O(n)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[2, 20, 4, 10, 3, 4, 5]], expected: 4 },
  { name: 'Example 2', args: [[0, 3, 2, 5, 4, 6, 1, 1]], expected: 7 },
  { name: 'Empty array', args: [[]], expected: 0 },
];

const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));
const range = (from: number, to: number, state: CellState): [number, CellState][] =>
  Array.from({ length: Math.max(to - from, 0) }, (_, k) => [from + k, state]);

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${ctx.returned}`, tone: 'success' };
}

// ════════════════════════════ Solution 1: Sorting ════════════════════════════
const sorting: SolutionSource = {
  name: 'Sorting',
  approach:
    'Sort the numbers. A consecutive sequence is now a run of neighbors that go up by exactly 1. ' +
    'Walk the array once: skip a number equal to the one before it, grow the streak if it is one more, ' +
    'and start a new streak otherwise. Sorting makes this O(n log n), so it does not meet the O(n) goal.',
  complexity: { time: 'O(n log n)', space: 'O(1) extra, besides sorting' },
  functionName: 'longestConsecutive',
  code: `function longestConsecutive(nums) {
    if (nums.length === 0) {
        return 0;
    }
    nums.sort((a, b) => a - b);
    let longest = 1;
    let streak = 1;
    for (let i = 1; i < nums.length; i++) {
        if (nums[i] === nums[i - 1]) {
            continue;
        }
        if (nums[i] === nums[i - 1] + 1) {
            streak++;
        } else {
            streak = 1;
        }
        longest = Math.max(longest, streak);
    }
    return longest;
}`,
  python: {
    functionName: 'longest_consecutive',
    code: `def longest_consecutive(nums: list[int]) -> int:
    if not nums:
        return 0
    nums.sort()
    longest = 1
    streak = 1
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            continue
        if nums[i] == nums[i - 1] + 1:
            streak += 1
        else:
            streak = 1
        longest = max(longest, streak)
    return longest`,
    lines: [1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 17, 19],
    watch: ['nums[i - 1]', 'nums[i]', 'streak', 'longest'],
    iterationColumns: ['i', 'nums[i]', 'streak', 'longest'],
  },
  watch: ['nums[i - 1]', 'nums[i]', 'streak', 'longest'],
  iterationColumns: ['i', 'nums[i]', 'streak', 'longest'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const i = ctx.vars.i as number | undefined;
    const streak = ctx.vars.streak as number | undefined;
    // Ids follow the values, so the cells slide to their places when the sort runs.
    const arr: ArrayVisual = { id: 'nums', label: 'nums', values: nums, ids: occurrenceIds(nums) };
    let message: Visual['message'];
    if (ctx.line === 5) message = { text: 'Sorting…', tone: 'info' };
    if (i !== undefined && i < nums.length && streak !== undefined) {
      arr.pointers = [{ name: 'i', index: i, color: 'blue' }];
      // The current streak: the cells before i that belong to it (duplicates included).
      const list: [number, CellState][] = [];
      // In sorted order, the streak is the run of neighbors that are equal or one apart, ending at i - 1.
      let start = i - 1;
      while (start > 0 && nums[start] - nums[start - 1] <= 1) start--;
      list.push(...range(start, i, 'match'));
      list.push([i - 1, 'compare'], [i, 'compare']);
      if (ctx.kind === 'test') {
        const state: CellState = ctx.cond ? 'match' : 'mismatch';
        if (ctx.line === 9 && ctx.cond) message = { text: `${nums[i]} again: skip it`, tone: 'info' };
        if (ctx.line === 12) {
          list.push([i, state]);
          message = ctx.cond
            ? { text: `${nums[i]} = ${nums[i - 1]} + 1: the streak grows`, tone: 'success' }
            : { text: `${nums[i]} ≠ ${nums[i - 1]} + 1: a new streak starts`, tone: 'info' };
        }
      }
      arr.cells = cells(list);
      arr.lifted = [i - 1, i];
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays: [arr], message } : { arrays: [arr] };
  },
};

// ════════════════════════════ Solution 2: Hash set ════════════════════════════
const hashSet: SolutionSource = {
  name: 'Hash set',
  approach:
    'Put all numbers in a Set, so "is x here?" is one lookup. A sequence starts at a number whose left neighbor (num - 1) is missing. ' +
    'Only from such a start, count up: num + 1, num + 2, … while they are in the Set. ' +
    'Each number is counted in only one sequence, so the whole run is O(n).',
  complexity: { time: 'O(n)', space: 'O(n) for the Set' },
  functionName: 'longestConsecutive',
  code: `function longestConsecutive(nums) {
    const numSet = new Set(nums);
    let longest = 0;
    for (const num of numSet) {
        if (!numSet.has(num - 1)) {
            let length = 1;
            while (numSet.has(num + length)) {
                length++;
            }
            longest = Math.max(longest, length);
        }
    }
    return longest;
}`,
  python: {
    functionName: 'longest_consecutive',
    approach:
      'Put all numbers in a set, so "is x here?" is one lookup. A sequence starts at a number whose left neighbor (num - 1) is missing. ' +
      'Only from such a start, count up: num + 1, num + 2, … while they are in the set. ' +
      'Each number is counted in only one sequence, so the whole run is O(n). ' +
      'A Python set has no fixed order, so the loop may not follow the order of nums.',
    complexity: { time: 'O(n)', space: 'O(n) for the set' },
    code: `def longest_consecutive(nums: list[int]) -> int:
    num_set = set(nums)
    longest = 0
    for num in num_set:
        if num - 1 not in num_set:
            length = 1
            while num + length in num_set:
                length += 1
            longest = max(longest, length)
    return longest`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 13],
    vars: { num_set: 'numSet' },
    watch: ['num', 'num - 1 in num_set', 'num + length', 'longest'],
    iterationColumns: ['num', 'num - 1 in num_set', 'length', 'longest'],
  },
  watch: ['num', 'numSet.has(num - 1)', 'num + length', 'longest'],
  iterationColumns: ['num', 'numSet.has(num - 1)', 'length', 'longest'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const set = ctx.vars.numSet as Set<Value> | undefined;
    const arrays: ArrayVisual[] = [{ id: 'nums', label: 'nums', values: nums }];
    let message: Visual['message'];
    if (set) {
      const values = [...set] as number[];
      const arr: ArrayVisual = { id: 'numSet', label: 'numbers in the set', values, ids: values.map(String) };
      const num = ctx.vars.num as number | undefined;
      const length = ctx.vars.length as number | undefined;
      if (num !== undefined && ctx.line >= 5 && ctx.line <= 10) {
        const at = values.indexOf(num);
        arr.pointers = [{ name: 'num', index: at, color: 'blue' }];
        const list: [number, CellState][] = [];
        if (ctx.line === 5 && ctx.kind === 'test') {
          // Is num - 1 in the Set? If it is, num is not a start.
          const left = values.indexOf(num - 1);
          list.push([at, ctx.cond ? 'active' : 'mismatch']);
          if (left >= 0) list.push([left, 'compare']);
          message = ctx.cond
            ? { text: `${num - 1} is missing: ${num} starts a sequence`, tone: 'success' }
            : { text: `${num - 1} is in the set: skip ${num}`, tone: 'info' };
        } else if (length !== undefined) {
          // The sequence so far: num, num + 1, …, num + length - 1. Then the number being looked up.
          for (let d = 0; d < length; d++) list.push([values.indexOf(num + d), 'match']);
          const next = values.indexOf(num + length);
          if (ctx.line === 7 && next >= 0) list.push([next, 'compare']);
          if (ctx.line === 7 && ctx.kind === 'loop' && next < 0) {
            message = { text: `${num + length} is missing: length ${length}`, tone: 'info' };
          }
          arr.lifted = list.map(([k]) => k).filter((k) => k >= 0);
        }
        arr.cells = cells(list.filter(([k]) => k >= 0));
      }
      arrays.push(arr);
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const longestConsecutiveSequence = defineProblem({
  id: 'longest-consecutive-sequence',
  title: 'Longest Consecutive Sequence',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/longest-consecutive-sequence',
  description:
    'Given an array of integers nums, return the length of the longest consecutive sequence of elements that can be formed. ' +
    'A consecutive sequence is a sequence of elements in which each element is exactly 1 greater than the previous element. ' +
    'The elements do not have to be consecutive in the original array. You must write an algorithm that runs in O(n) time.',
  solutions: [sorting, hashSet],
});
