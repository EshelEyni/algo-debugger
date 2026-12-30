import type { ArrayVisual, SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Find the Duplicate Number (NeetCode 150 · Linked List)
 * The array is a hidden linked list: index i points to index nums[i]. Every value is in 1..n, so the
 * walk from index 0 never leaves the array. Two indexes point to the duplicate, so the walk has a cycle,
 * and the cycle starts at the duplicate.
 *
 * Two solutions:
 * - Hash set:       remember the numbers you saw (O(n) space)
 * - Fast and slow:  Floyd's cycle finding on the hidden list (O(1) space, the array is not changed)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3, 2, 2]], expected: 2 },
  { name: 'Example 2', args: [[1, 2, 3, 4, 4]], expected: 4 },
  { name: 'Longer cycle', args: [[3, 1, 3, 4, 2]], expected: 3 },
];

// ════════════════════════════ Solution 1: Hash set ════════════════════════════
const hashSet: SolutionSource = {
  name: 'Hash set',
  approach: 'Walk the array and put each number in a set. The first number that is already in the set is the duplicate.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'findDuplicate',
  code: `function findDuplicate(nums) {
    const seen = new Set();
    for (let i = 0; i < nums.length; i++) {
        if (seen.has(nums[i])) {
            return nums[i];
        }
        seen.add(nums[i]);
    }
    return -1;
}`,
  python: {
    functionName: 'find_duplicate',
    code: `def find_duplicate(nums: list[int]) -> int:
    seen = set()
    for num in nums:
        if num in seen:
            return num
        seen.add(num)
    return -1`,
    lines: [1, 2, 3, 4, 5, 7, 9],
    // Every number before this one is in seen, so its size is the index of num.
    convert: (v, before) => ('num' in v ? { ...v, i: (before.seen as Set<Value>).size } : v),
    watch: ['num', 'seen'],
    iterationColumns: ['num', 'seen'],
  },
  watch: ['nums[i]', 'seen'],
  iterationColumns: ['nums[i]', 'seen'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const i = ctx.vars.i as number | undefined;
    const a = array('nums', nums);
    let message: Visual['message'];
    if (i !== undefined) {
      pointer(a, 'i', i, 'blue');
      mark(a, range(0, i, 'done'));
      lift(a, i);
      if (ctx.line === 4 && ctx.kind === 'test') {
        mark(a, [[i, ctx.cond ? 'match' : 'active']]);
        message = ctx.cond ? { text: `${nums[i]} is already in seen`, tone: 'success' } : { text: `${nums[i]} is new: add it`, tone: 'info' };
      }
    }
    const seen = ctx.vars.seen as Set<Value> | undefined;
    return visual(ctx, [a, seen ? array('seen-values', [...seen], 'seen') : undefined], message);
  },
};

/** The hidden list: 0 → nums[0] → nums[nums[0]] → … until an index repeats. */
function hiddenList(nums: number[]): ArrayVisual {
  const path: number[] = [];
  let x = 0;
  while (!path.includes(x)) {
    path.push(x);
    x = nums[x];
  }
  return { id: 'hidden-list', label: 'index → nums[index]', values: path, ids: path, linked: true, cycleTo: path.indexOf(x) };
}

// ════════════════════════════ Solution 2: Fast and slow ════════════════════════════
const fastSlow: SolutionSource = {
  name: 'Fast and slow',
  approach:
    'Treat index i as a node whose next is nums[i]. Start at 0. Phase 1: slow moves one step and fast two, until they meet inside the cycle. ' +
    'Phase 2: start slow2 at 0 and move slow and slow2 one step at a time. They meet where the cycle starts. ' +
    'Two indexes lead there, so that index is the duplicate number.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'findDuplicate',
  code: `function findDuplicate(nums) {
    let slow = 0;
    let fast = 0;
    while (true) {
        slow = nums[slow];
        fast = nums[nums[fast]];
        if (slow === fast) {
            break;
        }
    }
    let slow2 = 0;
    while (true) {
        slow = nums[slow];
        slow2 = nums[slow2];
        if (slow === slow2) {
            return slow;
        }
    }
}`,
  python: {
    functionName: 'find_duplicate',
    code: `def find_duplicate(nums: list[int]) -> int:
    slow = 0
    fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow2 = 0
    while True:
        slow = nums[slow]
        slow2 = nums[slow2]
        if slow == slow2:
            return slow`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16],
    watch: ['slow', 'fast', 'slow2'],
    iterationColumns: ['slow', 'fast', 'slow2'],
  },
  watch: ['slow', 'fast', 'slow2'],
  iterationColumns: ['slow', 'fast', 'slow2'],
  cases: CASES,
  visualize(ctx) {
    const nums = ctx.vars.nums as number[];
    const a = array('nums', nums);
    const h = hiddenList(nums);
    const at = (x: Value) => (typeof x === 'number' ? h.values.indexOf(x) : -1);
    const slow = ctx.vars.slow as number | undefined;
    const fast = ctx.vars.fast as number | undefined;
    const slow2 = ctx.vars.slow2 as number | undefined;
    if (slow !== undefined) pointer(h, 'slow', at(slow), 'blue');
    if (fast !== undefined && slow2 === undefined) pointer(h, 'fast', at(fast), 'orange');
    if (slow2 !== undefined) pointer(h, 'slow2', at(slow2), 'green');
    if (slow !== undefined) lift(a, slow);
    let message: Visual['message'];
    if (ctx.line === 7 && ctx.kind === 'test' && ctx.cond) message = { text: 'slow and fast met inside the cycle', tone: 'info' };
    if (ctx.line === 11) message = { text: 'Phase 2: slow2 starts at 0; both move one step', tone: 'info' };
    if (ctx.line === 15 && ctx.kind === 'test' && ctx.cond) {
      mark(h, [[at(slow!), 'match']]);
      message = { text: `They meet at ${slow}, where the cycle starts: the duplicate`, tone: 'success' };
    }
    return visual(ctx, [a, h], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const findTheDuplicateNumber = defineProblem({
  id: 'find-the-duplicate-number',
  title: 'Find the Duplicate Number',
  difficulty: 'Medium',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/find-duplicate-integer',
  description:
    'You are given an array of integers nums containing n + 1 integers. Each integer is in the range [1, n]. ' +
    'Every integer appears exactly once, except for one integer which appears two or more times. Return the integer that appears more than once. ' +
    'Do not change the array, and use O(1) extra space.',
  solutions: [hashSet, fastSlow],
});
