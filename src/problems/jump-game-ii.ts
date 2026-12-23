import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpRow, lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Jump Game II (NeetCode 150 · Greedy)
 * nums[i] is the longest jump from index i. The last index is always reachable. Find the fewest jumps.
 *
 * Two solutions:
 * - DP array:       dp[j] = the fewest jumps to reach j, relaxing every jump i → j (O(n²))
 * - Greedy windows: the indexes reachable with k jumps form a window; the next window ends at the farthest jump from it (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[2, 4, 1, 1, 1, 1]], expected: 2 },
  { name: 'Example 2', args: [[2, 1, 2, 1, 0]], expected: 2 },
];

// ════════════════════════════ Solution 1: DP array ════════════════════════════
const DP_CODE = `function jump(nums) {
    const n = nums.length;
    const dp = new Array(n).fill(Infinity);
    dp[0] = 0;
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j <= i + nums[i] && j < n; j++) {
            dp[j] = Math.min(dp[j], dp[i] + 1);
        }
    }
    return dp[n - 1];
}`;

const dpArray: SolutionSource = {
  name: 'DP array',
  approach:
    'dp[j] is the fewest jumps to reach j. dp[0] = 0. Go left to right: from each i, every j in i + 1 .. i + nums[i] can be reached ' +
    'with dp[i] + 1 jumps. Keep the smallest. The answer is dp[n - 1].',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'jump',
  code: DP_CODE,
  python: {
    functionName: 'jump',
    code: `def jump(nums: list[int]) -> int:
    n = len(nums)
    dp = [float("inf")] * n
    dp[0] = 0
    for i in range(n):
        for j in range(i + 1, min(i + nums[i] + 1, n)):
            dp[j] = min(dp[j], dp[i] + 1)
    return dp[n - 1]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 10],
    watch: ['i', 'j', 'dp[i] + 1', 'dp'],
    iterationColumns: ['i', 'dp'],
  },
  watch: ['i', 'j', 'dp[i] + 1', 'dp'],
  iterationColumns: ['i', 'dp'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const n = nums.length;
    const dp = v.dp as number[] | undefined;
    const i = v.i as number | undefined;
    const j = v.j as number | undefined;
    const inI = i !== undefined && i < n;
    const a = array('nums', nums);
    pointer(a, 'i', inI ? i : undefined, 'blue');
    if (inI) {
      mark(a, [...range(i + 1, Math.min(i + nums[i] + 1, n), 'compare'), [i, 'active']]);
      lift(a, i);
    }
    const relaxing = ctx.line === lineOf(DP_CODE, 'dp[j] = Math.min');
    let message: Visual['message'];
    if (relaxing && dp) message = { text: `Reach ${j} from ${i} in ${dp[i!] + 1} jumps${dp[i!] + 1 < dp[j!] ? ': better' : ''}`, tone: dp[i!] + 1 < dp[j!] ? 'success' : 'info' };
    const row = dp ? dpRow('dp-row', dp, 'dp (fewest jumps to reach each index)', { at: relaxing ? j : undefined, atName: 'j', reads: relaxing ? [i] : [], color: 'orange' }) : undefined;
    return visual(ctx, [a, row], message);
  },
};

// ════════════════════════════ Solution 2: Greedy windows ════════════════════════════
const GREEDY_CODE = `function jump(nums) {
    let jumps = 0;
    let end = 0;
    let farthest = 0;
    for (let i = 0; i < nums.length - 1; i++) {
        farthest = Math.max(farthest, i + nums[i]);
        if (i === end) {
            jumps++;
            end = farthest;
        }
    }
    return jumps;
}`;

const greedyWindows: SolutionSource = {
  name: 'Greedy windows',
  approach:
    'Think in rounds, like a BFS. The indexes that need exactly jumps jumps, and no fewer, form a window that ends at end. While walking ' +
    'through it, farthest tracks the farthest index one more jump can reach. At the window\'s end, take a jump: the next window ends at farthest. ' +
    'Stop before the last index, since no jump from there is needed.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'jump',
  code: GREEDY_CODE,
  python: {
    functionName: 'jump',
    code: `def jump(nums: list[int]) -> int:
    jumps = 0
    end = 0
    farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == end:
            jumps += 1
            end = farthest
    return jumps`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12],
    watch: ['i', 'end', 'farthest', 'jumps'],
    iterationColumns: ['i', 'farthest', 'end', 'jumps'],
  },
  watch: ['i', 'end', 'farthest', 'jumps'],
  iterationColumns: ['i', 'farthest', 'end', 'jumps'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = v.nums as number[];
    const n = nums.length;
    const i = v.i as number | undefined;
    const end = v.end as number;
    const farthest = v.farthest as number;
    const a = array('nums', nums, `nums (yellow: the window of ${v.jumps} jumps)`);
    const inI = i !== undefined && i < n;
    if (inI) {
      mark(a, [...range(Math.min(farthest, n - 1) >= end + 1 ? end + 1 : n, Math.min(farthest + 1, n), 'match'), ...range(0, i, 'done'), ...range(i, end + 1, 'compare'), [i, 'active']]);
      lift(a, i);
    }
    pointer(a, 'i', inI ? i : undefined, 'blue');
    pointer(a, 'end', Math.min(end, n - 1), 'orange');
    pointer(a, 'farthest', Math.min(farthest, n - 1), 'green');
    let message: Visual['message'];
    if (ctx.line === lineOf(GREEDY_CODE, 'if (i === end)') && ctx.kind === 'test' && ctx.cond) message = { text: `End of the window: one more jump reaches up to ${farthest}`, tone: 'success' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const jumpGameIi = defineProblem({
  id: 'jump-game-ii',
  title: 'Jump Game II',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/jump-game-ii',
  description:
    'You are given an integer array nums. You start at index 0, and nums[i] is the longest jump from index i. ' +
    'You can always reach the last index. Return the fewest jumps needed to reach it.',
  solutions: [dpArray, greedyWindows],
});
