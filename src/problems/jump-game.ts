import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Jump Game (NeetCode 150 · Greedy)
 * nums[i] is the longest jump from index i. Can you reach the last index from index 0?
 *
 * Two solutions:
 * - Reachable marks: mark every index each reachable index can jump to (O(n²))
 * - Greedy goal:     walk backward; an index that can jump to the goal becomes the new goal (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 0, 1, 0]], expected: true },
  { name: 'Example 2', args: [[1, 2, 1, 0, 1]], expected: false },
];

// ════════════════════════════ Solution 1: Reachable marks ════════════════════════════
const MARKS_CODE = `function canJump(nums) {
    const n = nums.length;
    const reach = new Array(n).fill(false);
    reach[0] = true;
    for (let i = 0; i < n; i++) {
        if (!reach[i]) {
            continue;
        }
        for (let j = i + 1; j <= i + nums[i] && j < n; j++) {
            reach[j] = true;
        }
    }
    return reach[n - 1];
}`;

const marks: SolutionSource = {
  name: 'Reachable marks',
  approach:
    'reach[i] says if index i can be reached. Index 0 can. Go left to right: from each reachable index i, mark i + 1 .. i + nums[i] as reachable. ' +
    'An index that is not reachable is skipped. The answer is reach[n - 1].',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'canJump',
  code: MARKS_CODE,
  python: {
    functionName: 'can_jump',
    code: `def can_jump(nums: list[int]) -> bool:
    n = len(nums)
    reach = [False] * n
    reach[0] = True
    for i in range(n):
        if not reach[i]:
            continue
        for j in range(i + 1, min(i + nums[i] + 1, n)):
            reach[j] = True
    return reach[n - 1]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 13],
    watch: ['i', 'nums[i]', 'j', 'reach'],
    iterationColumns: ['i', 'reach'],
  },
  watch: ['i', 'nums[i]', 'j', 'reach'],
  iterationColumns: ['i', 'reach'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const n = nums.length;
    const reach = v.reach as boolean[] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const a = array('nums', nums, 'nums (green: reachable)');
    if (reach) mark(a, reach.map((r, k) => [k, r ? 'match' : 'dim'] as [number, 'match' | 'dim']));
    const inI = i !== undefined && i < n;
    if (inI) {
      mark(a, [[i, 'active']]);
      lift(a, i);
    }
    pointer(a, 'i', inI ? i : undefined, 'blue');
    pointer(a, 'j', inI && j !== undefined && j < n && j <= i + nums[i] ? j : undefined, 'orange');
    let message: Visual['message'];
    if (ctx.line === lineOf(MARKS_CODE, 'if (!reach[i])') && ctx.kind === 'test') message = ctx.cond ? { text: `Index ${i} cannot be reached: skip it`, tone: 'warning' } : { text: `From ${i}, jump up to ${nums[i!]}: indexes ${i! + 1}..${Math.min(i! + nums[i!], n - 1)}`, tone: 'info' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Greedy goal ════════════════════════════
const GOAL_CODE = `function canJump(nums) {
    let goal = nums.length - 1;
    for (let i = nums.length - 2; i >= 0; i--) {
        if (i + nums[i] >= goal) {
            goal = i;
        }
    }
    return goal === 0;
}`;

const greedyGoal: SolutionSource = {
  name: 'Greedy goal',
  approach:
    'goal is the leftmost index known to reach the end; it starts at the last index. Walk i backward. If i can jump to goal ' +
    '(i + nums[i] >= goal), then reaching i is enough: goal moves to i. The answer is whether goal reaches 0.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'canJump',
  code: GOAL_CODE,
  python: {
    functionName: 'can_jump',
    code: `def can_jump(nums: list[int]) -> bool:
    goal = len(nums) - 1
    for i in range(len(nums) - 2, -1, -1):
        if i + nums[i] >= goal:
            goal = i
    return goal == 0`,
    lines: [1, 2, 3, 4, 5, 8],
    watch: ['i', 'i + nums[i]', 'goal'],
    iterationColumns: ['i', 'goal'],
  },
  watch: ['i', 'i + nums[i]', 'goal'],
  iterationColumns: ['i', 'goal'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const i = v.i as number | undefined;
    const goal = v.goal as number;
    const a = array('nums', nums, 'nums (green: can reach the end)');
    mark(a, range(goal, nums.length, 'match'));
    pointer(a, 'goal', goal, 'green');
    const inI = i !== undefined && i >= 0;
    pointer(a, 'i', inI ? i : undefined, 'blue');
    let message: Visual['message'];
    if (inI && ctx.line === lineOf(GOAL_CODE, 'if (i + nums[i]') && ctx.kind === 'test') {
      mark(a, [[i, ctx.cond ? 'active' : 'mismatch']]);
      lift(a, i, goal);
      message = ctx.cond ? { text: `${i} + ${nums[i]} = ${i + nums[i]} reaches ${goal}: ${i} is the new goal`, tone: 'success' } : { text: `${i} + ${nums[i]} = ${i + nums[i]} falls short of ${goal}`, tone: 'info' };
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const jumpGame = defineProblem({
  id: 'jump-game',
  title: 'Jump Game',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/jump-game',
  description:
    'You are given an integer array nums. You start at index 0, and nums[i] is the longest jump you can make from index i. ' +
    'Return true if you can reach the last index, and false otherwise.',
  solutions: [marks, greedyGoal],
});
