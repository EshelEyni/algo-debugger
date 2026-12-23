import type { ArrayVisual, CellState, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem, occurrenceIds } from '../engine/runner';

/*
 * Contains Duplicate (NeetCode 150 · Arrays & Hashing)
 * Two solutions: sorting (no extra memory) and a Set (O(n) time).
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3, 3]], expected: true },
  { name: 'Example 2', args: [[1, 2, 3, 4]], expected: false },
  { name: 'Unsorted with a duplicate', args: [[3, 1, 4, 1]], expected: true },
];

/** Cell colors from a list of [index, state]. Later entries win. */
const cells = (list: [number, CellState][]) => {
  const m = new Map(list);
  return [...m].map(([index, state]) => ({ index, state }));
};
const upTo = (n: number, state: CellState): [number, CellState][] => Array.from({ length: Math.max(n, 0) }, (_, k) => [k, state]);

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${ctx.returned}`, tone: ctx.returned ? 'success' : 'info' };
}

// ════════════════════════════ Solution 1: Sorting ════════════════════════════
const sorting: SolutionSource = {
  name: 'Sorting',
  approach:
    'Sort the array first. After sorting, equal values sit next to each other. ' +
    'Then one pass compares each value with the one before it. If any pair is equal, the array has a duplicate.',
  complexity: { time: 'O(n log n)', space: 'O(1) extra (sorts in place)' },
  functionName: 'hasDuplicate',
  code: `function hasDuplicate(nums) {
    nums.sort((a, b) => a - b);
    for (let i = 1; i < nums.length; i++) {
        if (nums[i] === nums[i - 1]) {
            return true;
        }
    }
    return false;
}`,
  python: {
    functionName: 'has_duplicate',
    code: `def has_duplicate(nums: list[int]) -> bool:
    nums.sort()
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            return True
    return False`,
    lines: [1, 2, 3, 4, 5, 8],
    watch: ['nums[i]', 'nums[i - 1]', 'nums[i] == nums[i - 1]'],
    iterationColumns: ['i', 'nums[i - 1]', 'nums[i]', 'nums[i] == nums[i - 1]'],
  },
  watch: ['nums[i]', 'nums[i - 1]', 'nums[i] === nums[i - 1]'],
  iterationColumns: ['i', 'nums[i - 1]', 'nums[i]', 'nums[i] === nums[i - 1]'],
  cases: CASES,
  visualize(ctx) {
    const nums = (ctx.vars.nums ?? []) as number[];
    const arr: ArrayVisual = { id: 'nums', label: 'nums', values: nums, ids: occurrenceIds(nums) };
    const i = ctx.vars.i as number | undefined;
    let message: Visual['message'];

    if (ctx.line === 2) {
      arr.cells = cells(upTo(nums.length, 'active'));
      message = { text: 'Sorting…', tone: 'info' };
    }
    if (i !== undefined) {
      arr.pointers = [
        { name: 'i - 1', index: i - 1, color: 'purple' },
        { name: 'i', index: i, color: 'blue' },
      ];
      const list = upTo(i - 1, 'done');
      if (ctx.kind === 'test') {
        list.push([i - 1, ctx.cond ? 'match' : 'compare'], [i, ctx.cond ? 'match' : 'compare']);
        arr.lifted = [i - 1, i];
      }
      if (ctx.line === 5) {
        list.push([i - 1, 'match'], [i, 'match']);
        arr.lifted = [i - 1, i];
        message = { text: `Duplicate found: ${nums[i]}`, tone: 'success' };
      }
      arr.cells = cells(list);
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays: [arr], message } : { arrays: [arr] };
  },
};

// ════════════════════════════ Solution 2: Hash set ════════════════════════════
const hashSet: SolutionSource = {
  name: 'Hash set',
  approach:
    'Walk through the array once and remember every value in a Set. ' +
    'Before adding a value, check if the Set already has it. If it does, the value appears twice.',
  complexity: { time: 'O(n)', space: 'O(n) for the Set' },
  functionName: 'hasDuplicate',
  code: `function hasDuplicate(nums) {
    const seen = new Set();
    for (const num of nums) {
        if (seen.has(num)) {
            return true;
        }
        seen.add(num);
    }
    return false;
}`,
  python: {
    functionName: 'has_duplicate',
    approach:
      'Walk through the list once and remember every value in a set. ' +
      'Before adding a value, check if it is already in the set. If it is, the value appears twice.',
    complexity: { time: 'O(n)', space: 'O(n) for the set' },
    code: `def has_duplicate(nums: list[int]) -> bool:
    seen = set()
    for num in nums:
        if num in seen:
            return True
        seen.add(num)
    return False`,
    lines: [1, 2, 3, 4, 5, 7, 9],
    watch: ['num', 'num in seen', 'seen'],
    iterationColumns: ['num', 'num in seen', 'len(seen)'],
  },
  watch: ['num', 'seen.has(num)', 'seen'],
  iterationColumns: ['num', 'seen.has(num)', 'seen.size'],
  cases: CASES,
  visualize(ctx) {
    const nums = (ctx.vars.nums ?? []) as number[];
    const seen = ctx.vars.seen as Set<Value> | undefined;
    const num = ctx.vars.num;
    // for...of has no index variable. The loop's pass number is the index of num.
    const index = ctx.loop?.line === 3 ? ctx.loop.index : ctx.vars.seen && !ctx.done ? nums.length : undefined;
    const numsArr: ArrayVisual = { id: 'nums', label: 'nums', values: nums };
    let message: Visual['message'];
    if (index !== undefined) {
      numsArr.pointers = [{ name: 'num', index, color: 'blue' }];
      const list = upTo(index, 'done');
      if (index < nums.length) list.push([index, ctx.line === 5 ? 'match' : 'active']);
      numsArr.cells = cells(list);
      if (index < nums.length) numsArr.lifted = [index];
    }
    const arrays = [numsArr];
    if (seen) {
      const values = [...seen];
      const setArr: ArrayVisual = { id: 'seen', label: 'seen (set)', values, ids: values.map(String) };
      const hit = num === undefined ? -1 : values.indexOf(num);
      if (ctx.kind === 'test') setArr.cells = cells(hit >= 0 ? [[hit, 'match']] : []);
      if (ctx.line === 5 && hit >= 0) {
        setArr.cells = cells([[hit, 'match']]);
        message = { text: `Duplicate found: ${num}`, tone: 'success' };
      }
      arrays.push(setArr);
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const containsDuplicate = defineProblem({
  id: 'contains-duplicate',
  title: 'Contains Duplicate',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/duplicate-integer',
  description:
    'Given an integer array nums, return true if any value appears more than once in the array, otherwise return false.',
  solutions: [sorting, hashSet],
});
