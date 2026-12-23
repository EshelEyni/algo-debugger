import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { dpTable, lineOf } from './dp';
import { array, lift, mark, pointer, range, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Burst Balloons (NeetCode 150 · 2-D Dynamic Programming)
 * Bursting balloon i pays left · nums[i] · right, with its current neighbors (1 past either end).
 * The trick: think of the LAST balloon k burst between two walls l and r. Its neighbors then are exactly l and r,
 * and the two sides (l..k and k..r) never touch each other.
 *
 * Two solutions:
 * - Brute force (every order): try every order of bursting, with a stack (O(n!))
 * - Interval DP:              dp[l][r] = the best for the balloons strictly between l and r (O(n³))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[4, 2, 3, 7]], expected: 143 },
  { name: 'Example 2', args: [[1, 5]], expected: 10 },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function maxCoins(nums) {
    let best = 0;
    const stack = [[nums, 0]];
    while (stack.length > 0) {
        const [left, coins] = stack.pop();
        if (left.length === 0) {
            best = Math.max(best, coins);
            continue;
        }
        for (let i = 0; i < left.length; i++) {
            const gain = (i > 0 ? left[i - 1] : 1) * left[i] * (i + 1 < left.length ? left[i + 1] : 1);
            const rest = [...left.slice(0, i), ...left.slice(i + 1)];
            stack.push([rest, coins + gain]);
        }
    }
    return best;
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force (every order)',
  approach:
    'The stack holds [balloons left, coins so far]. Pop one. If no balloons are left, that order is complete: keep the best total. ' +
    'Otherwise try bursting each balloon i next: it pays its left neighbor · itself · its right neighbor (1 past the ends), ' +
    'and push the rest with the new total. This tries all n! orders.',
  complexity: { time: 'O(n!)', space: 'O(n²) on the stack' },
  functionName: 'maxCoins',
  code: BRUTE_CODE,
  python: {
    functionName: 'max_coins',
    code: `def max_coins(nums: list[int]) -> int:
    best = 0
    stack = [(nums, 0)]
    while stack:
        left, coins = stack.pop()
        if not left:
            best = max(best, coins)
            continue
        for i in range(len(left)):
            before = left[i - 1] if i > 0 else 1
            after = left[i + 1] if i + 1 < len(left) else 1
            gain = before * left[i] * after
            rest = left[:i] + left[i + 1:]
            stack.append((rest, coins + gain))
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 11, 11, 12, 13, 16],
    watch: ['left', 'coins', 'i', 'gain', 'best'],
    iterationColumns: ['left', 'coins', 'best'],
  },
  watch: ['left', 'coins', 'i', 'gain', 'best'],
  iterationColumns: ['left', 'coins', 'best'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const left = v.left as number[] | undefined;
    const i = v.i as number | undefined;
    let row;
    let message: Visual['message'];
    if (left) {
      row = array('left-balloons', left, `balloons left (coins so far: ${v.coins})`);
      const at = i !== undefined && i < left.length ? i : undefined;
      pointer(row, 'i', at, 'blue');
      if (at !== undefined) {
        mark(row, [[at, 'active'], [at - 1, 'compare'], [at + 1, 'compare']]);
        lift(row, at);
      }
      if (ctx.line === lineOf(BRUTE_CODE, 'const rest')) message = { text: `Burst ${left[i!]}: ${i! > 0 ? left[i! - 1] : 1} · ${left[i!]} · ${i! + 1 < left.length ? left[i! + 1] : 1} = ${v.gain}`, tone: 'info' };
      if (ctx.line === lineOf(BRUTE_CODE, 'best = Math.max')) message = { text: `All burst: this order pays ${v.coins}`, tone: (v.coins as number) > (v.best as number) ? 'success' : 'info' };
    }
    const stack = v.stack as [number[], number][] | undefined;
    const s = listOfLists('stack', stack?.map(([l, c]) => `${l.length ? l.join(',') : '∅'} → ${c}`), 'stack (balloons left → coins so far; top at the right)');
    return visual(ctx, [row, s], message);
  },
};

// ════════════════════════════ Solution 2: Interval DP ════════════════════════════
const DP_CODE = `function maxCoins(nums) {
    const a = [1, ...nums, 1];
    const n = a.length;
    const dp = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let len = 2; len < n; len++) {
        for (let l = 0; l + len < n; l++) {
            const r = l + len;
            for (let k = l + 1; k < r; k++) {
                dp[l][r] = Math.max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);
            }
        }
    }
    return dp[0][n - 1];
}`;

const intervalDp: SolutionSource = {
  name: 'Interval DP',
  approach:
    'Add a 1 at both ends: a = [1, ...nums, 1]. dp[l][r] is the most coins from bursting every balloon strictly between l and r, ' +
    'with l and r still standing. Choose the balloon k that bursts last in there: at that moment its neighbors are l and r, so it pays ' +
    'a[l] · a[k] · a[r], plus dp[l][k] and dp[k][r] for the two sides. Fill short gaps first. The answer is dp[0][n - 1].',
  complexity: { time: 'O(n³)', space: 'O(n²)' },
  functionName: 'maxCoins',
  code: DP_CODE,
  python: {
    functionName: 'max_coins',
    approach:
      'Add a 1 at both ends: a = [1, *nums, 1]. dp[l][r] is the most coins from bursting every balloon strictly between l and r, ' +
      'with l and r still standing. Choose the balloon k that bursts last in there: at that moment its neighbors are l and r, so it pays ' +
      'a[l] · a[k] · a[r], plus dp[l][k] and dp[k][r] for the two sides. Fill short gaps first. The answer is dp[0][n - 1].',
    code: `def max_coins(nums: list[int]) -> int:
    a = [1, *nums, 1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for gap in range(2, n):
        for l in range(n - gap):
            r = l + gap
            for k in range(l + 1, r):
                dp[l][r] = max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k][r])
    return dp[0][n - 1]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 13],
    vars: { gap: 'len' },
    watch: ['l', 'r', 'k', 'dp[l][r]'],
    iterationColumns: ['gap', 'dp'],
  },
  watch: ['l', 'r', 'k', 'dp[l][r]'],
  iterationColumns: ['len', 'dp'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const a = v.a as number[] | undefined;
    const dp = v.dp as number[][] | undefined;
    const l = v.l as number | undefined;
    const r = v.r as number | undefined;
    const k = v.k as number | undefined;
    const filling = ctx.line === lineOf(DP_CODE, 'dp[l][r] = Math.max');
    let row;
    let message: Visual['message'];
    if (a) {
      row = array('a', a, 'a (nums with a 1 at each end)');
      if (l !== undefined && r !== undefined && r < a.length) {
        mark(row, [...range(0, l, 'dim'), ...range(r + 1, a.length, 'dim'), [l, 'compare'], [r, 'compare']]);
        pointer(row, 'l', l, 'blue');
        pointer(row, 'r', r, 'orange');
        if (filling) {
          mark(row, [[k!, 'active']]);
          lift(row, k);
          pointer(row, 'k (last)', k, 'purple');
          const pay = a[l] * a[k!] * a[r];
          message = { text: `${a[k!]} bursts last between ${a[l]} and ${a[r]}: ${dp![l][k!]} + ${a[l]}·${a[k!]}·${a[r]} + ${dp![k!][r]} = ${dp![l][k!] + pay + dp![k!][r]}`, tone: 'info' };
        }
      }
    }
    const g = dp
      ? dpTable('dp-table', dp as Value[][], 'dp[l][r] (best coins for the balloons strictly between l and r)', {
          at: filling ? [l, r] : undefined,
          atName: 'l,r',
          reads: filling ? [[l!, k!], [k!, r!]] : [],
          dim: (rr, cc) => cc < rr + 2,
        })
      : undefined;
    return visual(ctx, [row, g], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const burstBalloons = defineProblem({
  id: 'burst-balloons',
  title: 'Burst Balloons',
  difficulty: 'Hard',
  category: '2-D Dynamic Programming',
  url: 'https://neetcode.io/problems/burst-balloons',
  description:
    'You are given n balloons with numbers nums. Bursting balloon i gives nums[left] · nums[i] · nums[right] coins, where left and right ' +
    'are its current neighbors. Past either end counts as a balloon with 1. Return the most coins you can collect by bursting all balloons.',
  solutions: [bruteForce, intervalDp],
});
