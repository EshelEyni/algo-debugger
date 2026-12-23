import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Subsets II (NeetCode 150 · Backtracking)
 * Like Subsets, but nums may repeat values, and the answer must not list the same subset twice.
 * Sorting first puts equal values side by side.
 *
 * Two solutions:
 * - Every subset, then dedupe:      build all 2ⁿ subsets, then keep the first copy of each
 * - Extend only the newest subsets: a repeated value extends only the subsets made in the round before
 *
 * Any order is accepted. Each solution's cases list the order that solution builds.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 1]], expected: [[], [1], [1, 1], [2], [1, 2], [1, 1, 2]] },
  { name: 'Example 2', args: [[0]], expected: [[], [0]] },
  { name: 'Three of a kind', args: [[2, 2, 2]], expected: [[], [2], [2, 2], [2, 2, 2]] },
];

// ════════════════════════════ Solution 1: Every subset, then dedupe ════════════════════════════
const dedupe: SolutionSource = {
  name: 'Every subset, then dedupe',
  approach:
    'Sort nums, then build all 2ⁿ subsets as in Subsets: each number is added to a copy of every subset so far. ' +
    'Equal values make equal subsets (both 1s give [1]). A Set of keys like "1,2" keeps only the first copy of each.',
  complexity: { time: 'O(n · 2ⁿ)', space: 'O(n · 2ⁿ)' },
  functionName: 'subsetsWithDup',
  code: `function subsetsWithDup(nums) {
    const sorted = [...nums].sort((a, b) => a - b);
    const all = [[]];
    for (const num of sorted) {
        const size = all.length;
        for (let i = 0; i < size; i++) {
            all.push([...all[i], num]);
        }
    }
    const seen = new Set();
    const res = [];
    for (const s of all) {
        const key = s.join(',');
        if (!seen.has(key)) {
            seen.add(key);
            res.push(s);
        }
    }
    return res;
}`,
  python: {
    functionName: 'subsets_with_dup',
    approach:
      'Sort nums, then build all 2ⁿ subsets as in Subsets: each number is added to a copy of every subset so far. ' +
      'Equal values make equal subsets (both 1s give [1]). A set keeps only the first copy of each. ' +
      'A list cannot go into a set, but a tuple can, so the key is tuple(s).',
    code: `def subsets_with_dup(nums: list[int]) -> list[list[int]]:
    sorted_nums = sorted(nums)
    all_subsets = [[]]
    for num in sorted_nums:
        for i in range(len(all_subsets)):
            all_subsets.append(all_subsets[i] + [num])
    seen = set()
    res = []
    for s in all_subsets:
        key = tuple(s)
        if key not in seen:
            seen.add(key)
            res.append(s)
    return res`,
    lines: [1, 2, 3, 4, 6, 7, 10, 11, 12, 13, 14, 15, 16, 19],
    vars: { sorted_nums: 'sorted', all_subsets: 'all' },
    watch: ['num', 's', 'key'],
    iterationColumns: ['num', 's'],
  },
  watch: ['num', 's', 'key'],
  iterationColumns: ['num', 's'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const all = listOfLists('all', v.all as Value[], 'all (with duplicates)', ctx.line === 6 && ctx.loop?.index !== 0);
    let message: Visual['message'];
    if (all && ctx.loop?.line === 12) {
      const k = ctx.loop.index;
      mark(all, [...range(0, k, 'done'), [k, 'active']]);
      lift(all, k);
    }
    if (ctx.line === 14 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `${JSON.stringify(v.s)} is new`, tone: 'success' } : { text: `${JSON.stringify(v.s)} is a duplicate: skip it`, tone: 'warning' };
    }
    return visual(ctx, [v.sorted ? array('sorted', v.sorted as Value[]) : undefined, all, listOfLists('res', v.res as Value[], 'res')], message);
  },
};

// ════════════════════════════ Solution 2: Extend only the newest subsets ════════════════════════════
const newest: SolutionSource = {
  name: 'Extend only the newest subsets',
  approach:
    'Sort nums and grow the list as in Subsets. A new value extends every subset so far. A repeated value must not: adding the second 1 ' +
    'to [] would make [1] again. It extends only the subsets added in the round before (they already hold the first copy), ' +
    'which are the last `added` items of res.',
  complexity: { time: 'O(n · 2ⁿ)', space: 'O(n · 2ⁿ) for the answer' },
  functionName: 'subsetsWithDup',
  code: `function subsetsWithDup(nums) {
    const sorted = [...nums].sort((a, b) => a - b);
    const res = [[]];
    let added = 0;
    for (let k = 0; k < sorted.length; k++) {
        const begin = k > 0 && sorted[k] === sorted[k - 1] ? res.length - added : 0;
        const size = res.length;
        for (let i = begin; i < size; i++) {
            res.push([...res[i], sorted[k]]);
        }
        added = size - begin;
    }
    return res;
}`,
  python: {
    functionName: 'subsets_with_dup',
    code: `def subsets_with_dup(nums: list[int]) -> list[list[int]]:
    sorted_nums = sorted(nums)
    res = [[]]
    added = 0
    for k, num in enumerate(sorted_nums):
        begin = len(res) - added if k > 0 and num == sorted_nums[k - 1] else 0
        size = len(res)
        for i in range(begin, size):
            res.append(res[i] + [num])
        added = size - begin
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13],
    vars: { sorted_nums: 'sorted' },
    watch: ['num', 'begin', 'size', 'added'],
    iterationColumns: ['num', 'begin', 'added'],
  },
  watch: ['sorted[k]', 'begin', 'size', 'added'],
  iterationColumns: ['sorted[k]', 'begin', 'added'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const sorted = v.sorted ? array('sorted', v.sorted as Value[]) : undefined;
    if (sorted && v.k !== undefined) {
      pointer(sorted, 'k', v.k as number, 'blue');
      lift(sorted, v.k as number);
    }
    const res = listOfLists('res', v.res as Value[], 'res', ctx.line === 8 && ctx.loop?.index !== 0);
    let message: Visual['message'];
    if (res && v.begin !== undefined && v.size !== undefined) {
      mark(res, [...range(0, v.begin as number, 'dim'), ...range(v.begin as number, v.size as number, 'compare')]);
      pointer(res, 'begin', v.begin as number, 'green');
      pointer(res, 'i', v.i as number | undefined, 'blue');
      if (ctx.line === 7) {
        message = (v.begin as number) > 0
          ? { text: `${(v.sorted as Value[])[v.k as number]} repeats: extend only the ${v.added} newest subset(s)`, tone: 'warning' }
          : { text: `${(v.sorted as Value[])[v.k as number]} is new: extend every subset`, tone: 'info' };
      }
    }
    return visual(ctx, [sorted, res], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const subsetsII = defineProblem({
  id: 'subsets-ii',
  title: 'Subsets II',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/subsets-ii',
  description:
    'You are given an array nums that may contain duplicates. Return all possible subsets (the power set). ' +
    'The answer must not contain duplicate subsets. You may return them in any order.',
  solutions: [dedupe, newest],
});
