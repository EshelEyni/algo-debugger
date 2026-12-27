import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Sliding Window Maximum (NeetCode 150 · Sliding Window)
 * Return the largest number in every window of size k. Two solutions:
 * - Brute force:     scan each window for its max (O(n · k))
 * - Monotonic deque: keep indexes whose values go down from front to back; the front is the max (O(n))
 *
 * The deque is a plain array here (push, pop, shift), so it is easy to read.
 * shift() is O(n) in theory, but a real deque makes it O(1). The idea is the same.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 1, 0, 4, 2, 6], 3], expected: [2, 2, 4, 4, 6] },
  { name: 'Window of 1', args: [[5, 4, 3], 1], expected: [5, 4, 3] },
  { name: 'Going down', args: [[9, 8, 7, 6], 2], expected: [9, 8, 7] },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach: 'For each window start i, look at all k numbers in the window and keep the largest. Every window costs k steps.',
  complexity: { time: 'O(n · k)', space: 'O(1) extra' },
  functionName: 'maxSlidingWindow',
  code: `function maxSlidingWindow(nums, k) {
    const res = [];
    for (let i = 0; i + k <= nums.length; i++) {
        let max = nums[i];
        for (let j = i + 1; j < i + k; j++) {
            max = Math.max(max, nums[j]);
        }
        res.push(max);
    }
    return res;
}`,
  python: {
    functionName: 'max_sliding_window',
    code: `def max_sliding_window(nums: list[int], k: int) -> list[int]:
    res = []
    for i in range(len(nums) - k + 1):
        best = nums[i]
        for j in range(i + 1, i + k):
            best = max(best, nums[j])
        res.append(best)
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 8, 10],
    vars: { best: 'max' },
    watch: ['nums[j]', 'best', 'res'],
    iterationColumns: ['i', 'best'],
  },
  watch: ['nums[j]', 'max', 'res'],
  iterationColumns: ['i', 'max'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const k = ctx.vars.k as number;
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const a = array('nums', nums);
    let message: Visual['message'];
    if (i !== undefined && i + k <= nums.length) {
      pointer(a, 'i', i, 'blue');
      mark(a, range(i, i + k, 'active'));
      if (ctx.loop?.line === 5 && j !== undefined && j < i + k) {
        pointer(a, 'j', j, 'orange');
        mark(a, [[j, 'compare']]);
        lift(a, j);
      }
      if (ctx.line === 8) message = { text: `Window max: ${ctx.vars.max}`, tone: 'success' };
    }
    const res = ctx.vars.res as number[] | undefined;
    return visual(ctx, [a, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Monotonic deque ════════════════════════════
const deque: SolutionSource = {
  name: 'Monotonic deque',
  approach:
    'dq holds indexes, and their values never rise from front to back. So the front is always the max of the window. ' +
    'When nums[r] comes in, pop smaller values from the back: they can never be a max again, because nums[r] is bigger and stays longer. ' +
    'If the front index has left the window, shift it off. Once the first full window is reached, record nums[dq[0]].',
  complexity: { time: 'O(n)', space: 'O(k) for the deque' },
  functionName: 'maxSlidingWindow',
  code: `function maxSlidingWindow(nums, k) {
    const dq = [];
    const res = [];
    for (let r = 0; r < nums.length; r++) {
        // Remove smaller numbers from the back: they can't be the max anymore.
        while (dq.length > 0 && nums[dq[dq.length - 1]] < nums[r]) {
            dq.pop();
        }
        dq.push(r);
        // Remove the front index if it left the window.
        if (dq[0] <= r - k) {
            dq.shift();
        }
        // Once the first window is full, save its max (the front of dq).
        if (r >= k - 1) {
            res.push(nums[dq[0]]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'max_sliding_window',
    approach:
      'dq holds indexes, and their values never rise from front to back. So the front is always the max of the window. ' +
      'When nums[r] comes in, pop smaller values from the back: they can never be a max again, because nums[r] is bigger and stays longer. ' +
      'If the front index has left the window, remove it with popleft(). Once the first full window is reached, record nums[dq[0]]. ' +
      'Use a deque: popleft() is O(1), but pop(0) on a list is O(n).',
    code: `from collections import deque


def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq = deque()
    res = []
    for r, num in enumerate(nums):
        # Remove smaller numbers from the back: they can't be the max anymore.
        while dq and nums[dq[-1]] < num:
            dq.pop()
        dq.append(r)
        # Remove the front index if it left the window.
        if dq[0] <= r - k:
            dq.popleft()
        # Once the first window is full, save its max (the front of dq).
        if r >= k - 1:
            res.append(nums[dq[0]])
    return res`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 19],
    watch: ['num', 'dq', 'nums[dq[0]] if dq else None', 'res'],
    iterationColumns: ['r', 'num', 'dq'],
  },
  watch: ['nums[r]', 'dq', 'nums[dq[0]]', 'res'],
  iterationColumns: ['r', 'nums[r]', 'dq'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const k = ctx.vars.k as number;
    const r = ctx.vars.r as number | undefined;
    const dq = ctx.vars.dq as number[] | undefined;
    const a = array('nums', nums);
    let message: Visual['message'];
    if (r !== undefined && r < nums.length) {
      pointer(a, 'r', r, 'orange');
      mark(a, range(Math.max(0, r - k + 1), r + 1, 'active'));
      lift(a, r);
      if (dq && dq.length > 0) mark(a, [[dq[0], 'match']]);
    }
    // The deque holds indexes of nums. The number each index points to is in a small box under it.
    let d;
    if (dq) {
      d = { ...array('dq', dq, 'dq (indexes of nums)'), ids: dq.map(String), below: { label: 'in nums', values: dq.map((i) => nums[i]) } };
      if (dq.length > 0) mark(d, [[0, 'match']]);
      if (ctx.line === 6 && ctx.kind === 'loop' && ctx.cond) {
        mark(d, [[dq.length - 1, 'mismatch']]);
        message = { text: `${nums[dq[dq.length - 1]]} < ${nums[r!]}: pop it`, tone: 'warning' };
      }
      // The index that leaves dq (pop from the back, shift from the front) is red in nums too.
      const out = ctx.line === 7 ? dq.length - 1 : ctx.line === 12 ? 0 : undefined;
      if (out !== undefined) {
        mark(d, [[out, 'mismatch']]);
        mark(a, [[dq[out], 'mismatch']]);
      }
      if (ctx.line === 11 && ctx.kind === 'test' && ctx.cond) message = { text: `Index ${dq[0]} left the window: drop it from the front`, tone: 'warning' };
      if (ctx.line === 16) message = { text: `Window max: ${nums[dq[0]]}`, tone: 'success' };
    }
    const res = ctx.vars.res as number[] | undefined;
    return visual(ctx, [a, d, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const slidingWindowMaximum = defineProblem({
  id: 'sliding-window-maximum',
  title: 'Sliding Window Maximum',
  difficulty: 'Hard',
  category: 'Sliding Window',
  url: 'https://neetcode.io/problems/sliding-window-maximum',
  description:
    'You are given an array of integers nums and an integer k. There is a sliding window of size k that starts at the left edge ' +
    'of the array and moves one position to the right until it reaches the right edge. ' +
    'Return a list that contains the maximum element in the window at each step.',
  solutions: [bruteForce, deque],
});
