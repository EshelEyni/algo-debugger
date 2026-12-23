import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Subsets (NeetCode 150 · Backtracking)
 * Every number is either in a subset or not, so n numbers give 2ⁿ subsets.
 *
 * Two solutions:
 * - Grow the list:          start with [[]]; each number doubles the list by adding itself to every subset so far
 * - Backtracking (a stack): a stack of [start, subset] items; each item may add any later number
 *
 * Any order is accepted. Each solution's cases list the order that solution builds.
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

// ════════════════════════════ Solution 1: Grow the list ════════════════════════════
const grow: SolutionSource = {
  name: 'Grow the list',
  approach:
    'Start with one subset, the empty one. For each number, copy every subset you have so far and add the number to the copy. ' +
    'The old subsets are those without the number; the copies are those with it. After all numbers, the list holds all 2ⁿ subsets.',
  complexity: { time: 'O(n · 2ⁿ)', space: 'O(n · 2ⁿ) for the answer' },
  functionName: 'subsets',
  code: `function subsets(nums) {
    const res = [[]];
    for (const num of nums) {
        const size = res.length;
        for (let i = 0; i < size; i++) {
            res.push([...res[i], num]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'subsets',
    approach:
      'Start with one subset, the empty one. For each number, copy every subset you have so far and add the number to the copy. ' +
      'The old subsets are those without the number; the copies are those with it. After all numbers, the list holds all 2ⁿ subsets. ' +
      'range(len(res)) is computed once, before the loop, so the loop does not reach the new subsets. ' +
      'The inner loop also fits on one line: res += [s + [num] for s in res].',
    code: `def subsets(nums: list[int]) -> list[list[int]]:
    res = [[]]
    for num in nums:
        for i in range(len(res)):
            res.append(res[i] + [num])
    return res`,
    lines: [1, 2, 3, 5, 6, 9],
    watch: ['num', 'i', 'res[i]'],
    iterationColumns: ['num', 'len(res)'],
  },
  watch: ['num', 'i', 'res[i]'],
  iterationColumns: ['num', 'res.length'],
  cases: [
    { name: 'Example 1', args: [[1, 2, 3]], expected: [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]] },
    { name: 'Example 2', args: [[7]], expected: [[], [7]] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const nums = array('nums', v.nums as Value[]);
    if (ctx.loop && v.num !== undefined) {
      const k = (v.nums as Value[]).indexOf(v.num);
      mark(nums, [...range(0, k, 'done'), [k, 'active']]);
      lift(nums, k);
    }
    const res = listOfLists('res', v.res as Value[], 'res', ctx.line === 5 && ctx.loop?.index !== 0);
    let message: Visual['message'];
    if (res && v.i !== undefined && ctx.line === 6) {
      mark(res, [[v.i as number, 'compare']]);
      pointer(res, 'i', v.i as number, 'blue');
      message = { text: `Copy ${JSON.stringify((v.res as Value[])[v.i as number])} and add ${v.num}`, tone: 'info' };
    }
    return visual(ctx, [nums, res], message);
  },
};

// ════════════════════════════ Solution 2: Backtracking (a stack) ════════════════════════════
const backtrack: SolutionSource = {
  name: 'Backtracking (a stack)',
  approach:
    'A stack item [start, subset] is one partial choice: subset is final, and it may still add any number from index start on. ' +
    'Pop an item and record its subset. Then push one item per possible next number nums[i] (i ≥ start), with i + 1 as its new start. ' +
    'Pushing them in reverse order pops them in order, like recursion would.',
  complexity: { time: 'O(n · 2ⁿ)', space: 'O(n · 2ⁿ) for the answer' },
  functionName: 'subsets',
  code: `function subsets(nums) {
    const res = [];
    const stack = [[0, []]];
    while (stack.length > 0) {
        const [start, subset] = stack.pop();
        res.push(subset);
        for (let i = nums.length - 1; i >= start; i--) {
            stack.push([i + 1, [...subset, nums[i]]]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'subsets',
    code: `def subsets(nums: list[int]) -> list[list[int]]:
    res = []
    stack = [(0, [])]
    while stack:
        start, subset = stack.pop()
        res.append(subset)
        for i in reversed(range(start, len(nums))):
            stack.append((i + 1, subset + [nums[i]]))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 11],
    watch: ['start', 'subset', 'i'],
    iterationColumns: ['subset', 'start'],
  },
  watch: ['start', 'subset', 'i'],
  iterationColumns: ['subset', 'start'],
  cases: [
    { name: 'Example 1', args: [[1, 2, 3]], expected: [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]] },
    { name: 'Example 2', args: [[7]], expected: [[], [7]] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const nums = array('nums', v.nums as Value[]);
    if (v.start !== undefined) {
      mark(nums, range(0, v.start as number, 'dim'));
      pointer(nums, 'start', v.start as number, 'green');
    }
    pointer(nums, 'i', v.i as number | undefined, 'blue');
    const stack = v.stack as Value[][] | undefined;
    const st = listOfLists('stack', stack?.map((x) => x[1]), 'stack of subsets (top →), start below');
    if (st && stack) st.indexLabels = stack.map((x) => String(x[0]));
    let message: Visual['message'];
    if (ctx.line === 6) message = { text: `Record ${JSON.stringify(v.subset)}`, tone: 'success' };
    return visual(ctx, [nums, st, listOfLists('res', v.res as Value[], 'res', ctx.line > 6 || ctx.line === 4)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const subsets = defineProblem({
  id: 'subsets',
  title: 'Subsets',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/subsets',
  description:
    'You are given an array nums of unique integers. Return all possible subsets (the power set). It must not contain duplicate subsets. ' +
    'You may return them in any order.',
  solutions: [grow, backtrack],
});
