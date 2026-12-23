import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Combination Sum II (NeetCode 150 · Backtracking)
 * Each number may be used once, but candidates can repeat (like two 2s), and the answer must not list a combination twice.
 * Sorting puts equal numbers side by side, which makes duplicates easy to spot.
 *
 * Two solutions:
 * - Every subset, then dedupe: take or skip each number; keep a Set of combinations already found
 * - Skip repeated choices:     at each position, try each distinct value once, so no duplicate is ever built
 *
 * Any order is accepted. Each solution's cases list the order that solution builds.
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[9, 2, 2, 4, 6, 1, 5], 8], expected: [[1, 2, 5], [2, 2, 4], [2, 6]] },
  { name: 'Example 2', args: [[1, 2, 3, 4, 5], 7], expected: [[1, 2, 4], [2, 5], [3, 4]] },
];

// ════════════════════════════ Solution 1: Every subset, then dedupe ════════════════════════════
const dedupe: SolutionSource = {
  name: 'Every subset, then dedupe',
  approach:
    'Sort the numbers. A stack item [i, combo, total] has decided numbers 0..i - 1. For nums[i], push two items: skip it, or take it. ' +
    'A combination that reaches the target is recorded, unless the Set says it was found before (the two 2s make the same [2, 6] twice). ' +
    'This builds duplicates and throws them away, so it does extra work.',
  complexity: { time: 'O(n · 2ⁿ)', space: 'O(n · 2ⁿ)' },
  functionName: 'combinationSum2',
  code: `function combinationSum2(candidates, target) {
    const nums = [...candidates].sort((a, b) => a - b);
    const seen = new Set();
    const res = [];
    const stack = [[0, [], 0]];
    while (stack.length > 0) {
        const [i, combo, total] = stack.pop();
        if (total === target) {
            const key = combo.join(',');
            if (!seen.has(key)) {
                seen.add(key);
                res.push(combo);
            }
            continue;
        }
        if (i === nums.length || total > target) {
            continue;
        }
        stack.push([i + 1, combo, total]);
        stack.push([i + 1, [...combo, nums[i]], total + nums[i]]);
    }
    return res;
}`,
  python: {
    functionName: 'combination_sum2',
    approach:
      'Sort the numbers. A stack item (i, combo, total) has decided numbers 0..i - 1. For nums[i], add two items: skip it, or take it. ' +
      'A combination that reaches the target is recorded, unless the set says it was found before (the two 2s make the same [2, 6] twice). ' +
      'A list cannot go into a set, but a tuple can, so the key is tuple(combo). ' +
      'This builds duplicates and throws them away, so it does extra work.',
    code: `def combination_sum2(candidates: list[int], target: int) -> list[list[int]]:
    nums = sorted(candidates)
    seen = set()
    res = []
    stack = [(0, [], 0)]
    while stack:
        i, combo, total = stack.pop()
        if total == target:
            key = tuple(combo)
            if key not in seen:
                seen.add(key)
                res.append(combo)
            continue
        if i == len(nums) or total > target:
            continue
        stack.append((i + 1, combo, total))
        stack.append((i + 1, combo + [nums[i]], total + nums[i]))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 17, 19, 20, 22],
    watch: ['i', 'combo', 'total'],
    iterationColumns: ['combo', 'total'],
  },
  watch: ['i', 'combo', 'total'],
  iterationColumns: ['combo', 'total'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums ? array('nums', v.nums as Value[]) : undefined;
    if (nums && v.i !== undefined) {
      mark(nums, range(0, v.i as number, 'done'));
      pointer(nums, 'i', v.i as number, 'blue');
      lift(nums, v.i as number);
    }
    let message: Visual['message'];
    if (ctx.line === 10 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `New combination ${JSON.stringify(v.combo)}`, tone: 'success' } : { text: `${JSON.stringify(v.combo)} was already found: skip it`, tone: 'warning' };
    }
    if (ctx.line === 16 && ctx.kind === 'test' && ctx.cond) {
      message = { text: (v.total as number) > (v.target as number) ? `${v.total} is past the target: stop` : 'No numbers left: stop', tone: 'info' };
    }
    const stack = v.stack as Value[][] | undefined;
    const st = listOfLists('stack', stack?.map((x) => x[1]), 'stack (top →), next index below');
    if (st && stack) st.indexLabels = stack.map((x) => String(x[0]));
    return visual(ctx, [nums, st, listOfLists('res', v.res as Value[], 'res')], message);
  },
};

// ════════════════════════════ Solution 2: Skip repeated choices ════════════════════════════
const skip: SolutionSource = {
  name: 'Skip repeated choices',
  approach:
    'Sort the numbers. A stack item [start, combo, total] may add one number nums[i] with i ≥ start; the next start is i + 1. ' +
    'If nums[i] equals nums[i - 1] and i > start, adding it would build the same combinations as nums[i - 1] did, so skip it. ' +
    'A number that would pass the target is skipped too. No duplicate is ever built.',
  complexity: { time: 'O(n · 2ⁿ)', space: 'O(n) per combination' },
  functionName: 'combinationSum2',
  code: `function combinationSum2(candidates, target) {
    const nums = [...candidates].sort((a, b) => a - b);
    const res = [];
    const stack = [[0, [], 0]];
    while (stack.length > 0) {
        const [start, combo, total] = stack.pop();
        if (total === target) {
            res.push(combo);
            continue;
        }
        for (let i = nums.length - 1; i >= start; i--) {
            if (i > start && nums[i] === nums[i - 1]) {
                continue;
            }
            if (total + nums[i] <= target) {
                stack.push([i + 1, [...combo, nums[i]], total + nums[i]]);
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'combination_sum2',
    approach:
      'Sort the numbers. A stack item (start, combo, total) may add one number nums[i] with i ≥ start; the next start is i + 1. ' +
      'If nums[i] equals nums[i - 1] and i > start, adding it would build the same combinations as nums[i - 1] did, so skip it. ' +
      'A number that would pass the target is skipped too. No duplicate is ever built. ' +
      'The recursive version has the same loop and the same check. It calls itself with i + 1 and does not use a stack.',
    code: `def combination_sum2(candidates: list[int], target: int) -> list[list[int]]:
    nums = sorted(candidates)
    res = []
    stack = [(0, [], 0)]
    while stack:
        start, combo, total = stack.pop()
        if total == target:
            res.append(combo)
            continue
        for i in reversed(range(start, len(nums))):
            if i > start and nums[i] == nums[i - 1]:
                continue
            if total + nums[i] <= target:
                stack.append((i + 1, combo + [nums[i]], total + nums[i]))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 20],
    watch: ['start', 'combo', 'total', 'i'],
    iterationColumns: ['combo', 'total'],
  },
  watch: ['start', 'combo', 'total', 'i'],
  iterationColumns: ['combo', 'total'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums ? array('nums', v.nums as Value[]) : undefined;
    if (nums && v.start !== undefined) {
      mark(nums, range(0, v.start as number, 'dim'));
      pointer(nums, 'start', v.start as number, 'green');
    }
    if (nums) pointer(nums, 'i', v.i as number | undefined, 'blue');
    let message: Visual['message'];
    if (nums && ctx.line === 12 && ctx.kind === 'test' && ctx.cond) {
      mark(nums, [[v.i as number, 'mismatch'], [(v.i as number) - 1, 'compare']]);
      message = { text: `nums[${v.i}] repeats nums[${(v.i as number) - 1}] = ${(v.nums as Value[])[v.i as number]}: skip it`, tone: 'warning' };
    }
    if (ctx.line === 7 && ctx.kind === 'test' && ctx.cond) message = { text: `${JSON.stringify(v.combo)} sums to ${v.target}`, tone: 'success' };
    const stack = v.stack as Value[][] | undefined;
    const st = listOfLists('stack', stack?.map((x) => x[1]), 'stack (top →), total below');
    if (st && stack) st.indexLabels = stack.map((x) => String(x[2]));
    return visual(ctx, [nums, st, listOfLists('res', v.res as Value[], 'res', ctx.line === 9)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const combinationSumII = defineProblem({
  id: 'combination-sum-ii',
  title: 'Combination Sum II',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/combination-target-sum-ii',
  description:
    'You are given an array of positive integers candidates (it may have duplicates) and a positive target. Return all unique combinations of candidates that sum to target. ' +
    'Each element may be used at most once in a combination, and the answer must not contain duplicate combinations. You may return them in any order.',
  solutions: [dedupe, skip],
});
