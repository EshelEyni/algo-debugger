import type { ArrayVisual, CellState, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';

/*
 * Two Sum (NeetCode 150 · Arrays & Hashing)
 * Two solutions: brute force (check every pair) and a Map from value to index (one pass).
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[3, 4, 5, 6], 7], expected: [0, 1] },
  { name: 'Example 2', args: [[4, 5, 6], 10], expected: [0, 2] },
  { name: 'Example 3', args: [[5, 5], 10], expected: [0, 1] },
  { name: 'Pair at the ends', args: [[3, 1, 9, 4], 7], expected: [0, 3] },
];

const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${JSON.stringify(ctx.returned)}`, tone: 'success' };
}

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Try every pair of indexes i < j and check if nums[i] + nums[j] equals the target. ' +
    'It needs no extra memory, but with n numbers there are about n² / 2 pairs to check.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'twoSum',
  code: `function twoSum(nums, target) {
    for (let i = 0; i < nums.length; i++) {
        for (let j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] === target) {
                return [i, j];
            }
        }
    }
    return [];
}`,
  python: {
    functionName: 'two_sum',
    code: `def two_sum(nums: list[int], target: int) -> list[int]:
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
    lines: [1, 2, 3, 4, 5, 9],
    watch: ['nums[i]', 'nums[j]', 'nums[i] + nums[j]', 'target'],
    iterationColumns: ['i', 'nums[i]', 'j', 'nums[i] + nums[j]'],
  },
  watch: ['nums[i]', 'nums[j]', 'nums[i] + nums[j]', 'target'],
  iterationColumns: ['i', 'nums[i]', 'j', 'nums[i] + nums[j]'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const target = ctx.vars.target as number;
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const arr: ArrayVisual = { id: 'nums', label: 'nums', values: nums, pointers: [] };
    let message: Visual['message'];

    if (i !== undefined) arr.pointers!.push({ name: 'i', index: i, color: 'blue' });
    if (j !== undefined) arr.pointers!.push({ name: 'j', index: j, color: 'orange' });
    if (i !== undefined && j !== undefined && j < nums.length) {
      const found = ctx.line === 5 || (ctx.kind === 'test' && ctx.cond);
      const state: CellState = found ? 'match' : ctx.kind === 'test' ? 'mismatch' : 'compare';
      arr.cells = cells([
        [i, state],
        [j, state],
      ]);
      arr.lifted = [i, j];
      if (ctx.kind === 'test' || ctx.line === 5) {
        message = {
          text: `${nums[i]} + ${nums[j]} = ${nums[i] + nums[j]}${found ? ` = ${target}` : ` ≠ ${target}`}`,
          tone: found ? 'success' : 'info',
        };
      }
    } else if (i !== undefined && i < nums.length) {
      arr.cells = cells([[i, 'active']]);
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays: [arr], message } : { arrays: [arr] };
  },
};

// ════════════════════════════ Solution 2: Hash map ════════════════════════════
const hashMap: SolutionSource = {
  name: 'Hash map',
  approach:
    'Walk through the array once. For each number, the partner it needs is target - nums[i]. ' +
    'A Map remembers the index of every number seen so far, so checking for the partner is one lookup. ' +
    'If the partner is there, return both indexes. If not, store the current number and move on.',
  complexity: { time: 'O(n)', space: 'O(n) for the Map' },
  functionName: 'twoSum',
  code: `function twoSum(nums, target) {
    const indexOf = new Map();
    for (let i = 0; i < nums.length; i++) {
        const diff = target - nums[i];
        if (indexOf.has(diff)) {
            return [indexOf.get(diff), i];
        }
        indexOf.set(nums[i], i);
    }
    return [];
}`,
  python: {
    functionName: 'two_sum',
    approach:
      'Walk through the list once. For each number, the partner it needs is target - num. ' +
      'A dict remembers the index of every number seen so far, so checking for the partner is one lookup. ' +
      'If the partner is there, return both indexes. If not, store the current number and move on. ' +
      'enumerate gives the index and the number together.',
    complexity: { time: 'O(n)', space: 'O(n) for the dict' },
    code: `def two_sum(nums: list[int], target: int) -> list[int]:
    index_of = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in index_of:
            return [index_of[diff], i]
        index_of[num] = i
    return []`,
    lines: [1, 2, 3, 4, 5, 6, 8, 10],
    vars: { index_of: 'indexOf' },
    watch: ['num', 'diff', 'diff in index_of', 'index_of'],
    iterationColumns: ['i', 'num', 'diff', 'diff in index_of'],
  },
  watch: ['nums[i]', 'diff', 'indexOf.has(diff)', 'indexOf'],
  iterationColumns: ['i', 'nums[i]', 'diff', 'indexOf.has(diff)'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const i = ctx.vars.i as number | undefined;
    const diff = ctx.vars.diff as number | undefined;
    const map = ctx.vars.indexOf as Map<Value, Value> | undefined;
    const numsArr: ArrayVisual = { id: 'nums', label: 'nums', values: nums };
    let message: Visual['message'];
    const arrays = [numsArr];

    if (i !== undefined) {
      numsArr.pointers = [{ name: 'i', index: i, color: 'blue' }];
      const list: [number, CellState][] = Array.from({ length: Math.min(i, nums.length) }, (_, k) => [k, 'done']);
      if (i < nums.length) list.push([i, 'active']);
      numsArr.cells = cells(list);
      if (i < nums.length) numsArr.lifted = [i];
    }
    if (map) {
      // Draw the Map as its values (indexes), with its keys (numbers) under the cells.
      const keys = [...map.keys()];
      const mapArr: ArrayVisual = {
        id: 'indexOf',
        label: 'seen so far (number → index)',
        values: [...map.values()],
        ids: keys.map(String),
        indexLabels: keys.map(String),
      };
      const hit = diff === undefined ? -1 : keys.indexOf(diff);
      if (hit >= 0 && (ctx.kind === 'test' || ctx.line === 6)) {
        mapArr.cells = cells([[hit, 'match']]);
        mapArr.lifted = [hit];
        const partner = map.get(diff) as number;
        numsArr.cells = cells([...(numsArr.cells ?? []).map((c) => [c.index, c.state] as [number, CellState]), [partner, 'match'], [i!, 'match']]);
        message = { text: `Found ${diff} at index ${partner}`, tone: 'success' };
      } else if (ctx.kind === 'test' && diff !== undefined) {
        message = { text: `Need ${diff}: not seen yet`, tone: 'info' };
      }
      arrays.push(mapArr);
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const twoSum = defineProblem({
  id: 'two-sum',
  title: 'Two Sum',
  difficulty: 'Easy',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/two-integer-sum',
  description:
    'Given an array of integers nums and an integer target, return the indices i and j such that ' +
    'nums[i] + nums[j] == target and i != j. You may assume that every input has exactly one pair of indices ' +
    'i and j that satisfy the condition. Return the answer with the smaller index first.',
  solutions: [bruteForce, hashMap],
});
