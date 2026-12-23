import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Combination Sum (NeetCode 150 · Backtracking)
 * Each number may be used any number of times. To avoid the same combination in a different order,
 * a combination only uses numbers at or after the index of its last number.
 *
 * Two solutions:
 * - Backtracking (a stack): grow combinations one number at a time; stop a branch when it would pass the target
 * - Build up by sum:        dp[s] lists every combination that sums to s; each number extends the lists in turn
 *
 * Any order is accepted. Each solution's cases list the order that solution builds.
 * The app steps one function and not recursive calls, so both solutions use loops.
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const EX1 = [[2, 5, 6, 9], 9];
const EX2 = [[3, 4, 5], 16];
const EX3 = [[3], 5];

// ════════════════════════════ Solution 1: Backtracking (a stack) ════════════════════════════
const backtrack: SolutionSource = {
  name: 'Backtracking (a stack)',
  approach:
    'A stack item [start, combo, total] is a partial combination with its sum. Pop one. If total equals the target, record combo. ' +
    'Otherwise try each number nums[i] with i ≥ start (the same number again is allowed, so the new start is i). ' +
    'A number that would push the total past the target is skipped, which cuts that whole branch.',
  complexity: { time: 'O(n^(t / m + 1)), t = target, m = the smallest number', space: 'O(t / m) per combination' },
  functionName: 'combinationSum',
  code: `function combinationSum(nums, target) {
    const res = [];
    const stack = [[0, [], 0]];
    while (stack.length > 0) {
        const [start, combo, total] = stack.pop();
        if (total === target) {
            res.push(combo);
            continue;
        }
        for (let i = nums.length - 1; i >= start; i--) {
            if (total + nums[i] <= target) {
                stack.push([i, [...combo, nums[i]], total + nums[i]]);
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'combination_sum',
    approach:
      'A stack item (start, combo, total) is a partial combination with its sum. Pop one. If total equals the target, record combo. ' +
      'Otherwise try each number nums[i] with i ≥ start (the same number again is allowed, so the new start is i). ' +
      'A number that would push the total past the target is skipped, which cuts that whole branch. ' +
      'combo + [nums[i]] makes a new list, so stack items never share one. ' +
      'The recursive version keeps one list: it appends a number, calls itself, and pops the number again.',
    code: `def combination_sum(nums: list[int], target: int) -> list[list[int]]:
    res = []
    stack = [(0, [], 0)]
    while stack:
        start, combo, total = stack.pop()
        if total == target:
            res.append(combo)
            continue
        for i in reversed(range(start, len(nums))):
            if total + nums[i] <= target:
                stack.append((i, combo + [nums[i]], total + nums[i]))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 16],
    watch: ['combo', 'total', 'i'],
    iterationColumns: ['combo', 'total'],
  },
  watch: ['combo', 'total', 'i'],
  iterationColumns: ['combo', 'total'],
  cases: [
    { name: 'Example 1', args: EX1, expected: [[2, 2, 5], [9]] },
    { name: 'Example 2', args: EX2, expected: [[3, 3, 3, 3, 4], [3, 3, 5, 5], [3, 4, 4, 5], [4, 4, 4, 4]] },
    { name: 'Example 3', args: EX3, expected: [] },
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
    const st = listOfLists('stack', stack?.map((x) => x[1]), 'stack (top →), total below');
    if (st && stack) st.indexLabels = stack.map((x) => String(x[2]));
    let message: Visual['message'];
    if (ctx.line === 6 && ctx.kind === 'test' && ctx.cond) message = { text: `${JSON.stringify(v.combo)} sums to ${v.target}`, tone: 'success' };
    if (ctx.line === 11 && ctx.kind === 'test') {
      const x = (v.nums as number[])[v.i as number];
      lift(nums, v.i as number);
      if (!ctx.cond) message = { text: `${v.total} + ${x} passes ${v.target}: skip`, tone: 'warning' };
    }
    return visual(ctx, [nums, st, listOfLists('res', v.res as Value[], 'res', ctx.line === 8)], message);
  },
};

// ════════════════════════════ Solution 2: Build up by sum ════════════════════════════
const bySum: SolutionSource = {
  name: 'Build up by sum',
  approach:
    'dp[s] holds every combination (so far) that sums to s; dp[0] holds the empty one. Take the numbers one at a time. ' +
    'For a number num, every combination for s - num plus num is a combination for s. Going through s upward lets num be used again. ' +
    'Because the numbers are taken one after another, each combination is built in only one order.',
  complexity: { time: 'O(n · t + c · t² / m), c = combinations per sum, m = the smallest number', space: 'O(c · t² / m)' },
  functionName: 'combinationSum',
  code: `function combinationSum(nums, target) {
    const dp = Array.from({ length: target + 1 }, () => []);
    dp[0].push([]);
    for (const num of nums) {
        for (let s = num; s <= target; s++) {
            for (const combo of dp[s - num]) {
                dp[s].push([...combo, num]);
            }
        }
    }
    return dp[target];
}`,
  python: {
    functionName: 'combination_sum',
    code: `def combination_sum(nums: list[int], target: int) -> list[list[int]]:
    dp = [[] for _ in range(target + 1)]
    dp[0].append([])
    for num in nums:
        for s in range(num, target + 1):
            for combo in dp[s - num]:
                dp[s].append(combo + [num])
    return dp[target]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 11],
    watch: ['num', 's', 'combo', 'dp[s]'],
    iterationColumns: ['num', 'len(dp[target])'],
  },
  watch: ['num', 's', 'combo', 'dp[s]'],
  iterationColumns: ['num', 'dp[target].length'],
  cases: [
    { name: 'Example 1', args: EX1, expected: [[2, 2, 5], [9]] },
    { name: 'Example 2', args: EX2, expected: [[3, 3, 3, 3, 4], [4, 4, 4, 4], [3, 4, 4, 5], [3, 3, 5, 5]] },
    { name: 'Example 3', args: EX3, expected: [] },
  ],
  visualize(ctx) {
    const v = ctx.vars;
    const dp = v.dp as Value[][] | undefined;
    if (!dp) return visual(ctx, [array('nums', v.nums as Value[])]);
    const counts = { ...array('dp-counts', dp.map((x) => x.length), 'dp[s]: how many combinations sum to s'), compact: true };
    const s = v.s as number | undefined;
    const num = v.num as number | undefined;
    let message: Visual['message'];
    if (s !== undefined && num !== undefined) {
      pointer(counts, 's', s, 'blue');
      pointer(counts, 's - num', s - num, 'orange');
      mark(counts, [[s - num, 'compare'], [s, 'active']]);
      lift(counts, s);
      if (ctx.line === 7) message = { text: `${JSON.stringify(v.combo)} + ${num} sums to ${s}`, tone: 'success' };
    }
    const cur = s !== undefined ? listOfLists('dp-s', dp[s], `dp[${s}]`) : undefined;
    return visual(ctx, [array('nums', v.nums as Value[]), counts, cur, listOfLists('dp-target', dp[v.target as number], `dp[${v.target}] (the answer)`)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const combinationSum = defineProblem({
  id: 'combination-sum',
  title: 'Combination Sum',
  difficulty: 'Medium',
  category: 'Backtracking',
  url: 'https://neetcode.io/problems/combination-target-sum',
  description:
    'You are given an array of distinct positive integers nums and a positive target. Return all unique combinations of nums that sum to target. ' +
    'The same number may be used any number of times. Two combinations are the same if they use the same numbers the same number of times. ' +
    'You may return them in any order.',
  solutions: [backtrack, bySum],
});
