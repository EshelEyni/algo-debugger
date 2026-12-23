import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';
import { listOfLists } from './lists';

/*
 * Merge Triplets to Form Target Triplet (NeetCode 150 · Greedy)
 * Merging takes the max of each position. A triplet with any value above the target can never be used:
 * the max could only grow. Every other triplet is safe to merge.
 *
 * Two solutions:
 * - Brute force (every subset): merge each subset of triplets and compare with the target (O(2^n · n))
 * - Greedy:                     merge only safe triplets and note which target values they hit exactly (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[[1, 2, 3], [7, 1, 1]], [7, 2, 3]], expected: true },
  { name: 'Example 2', args: [[[2, 5, 6], [1, 4, 4], [5, 7, 5]], [5, 4, 6]], expected: false },
  { name: 'Three needed', args: [[[2, 5, 3], [1, 8, 4], [1, 7, 5]], [2, 7, 5]], expected: true },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function mergeTriplets(triplets, target) {
    const n = triplets.length;
    for (let mask = 1; mask < 1 << n; mask++) {
        const merged = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            if (mask & (1 << i)) {
                for (let k = 0; k < 3; k++) {
                    merged[k] = Math.max(merged[k], triplets[i][k]);
                }
            }
        }
        if (merged[0] === target[0] && merged[1] === target[1] && merged[2] === target[2]) {
            return true;
        }
    }
    return false;
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force (every subset)',
  approach:
    'Each bit of mask says if a triplet is in the subset. For every non-empty subset, merge its triplets (the max at each position) ' +
    'and compare with the target. This tries all 2^n - 1 subsets.',
  complexity: { time: 'O(2^n · n)', space: 'O(1)' },
  functionName: 'mergeTriplets',
  code: BRUTE_CODE,
  python: {
    functionName: 'merge_triplets',
    code: `def merge_triplets(triplets: list[list[int]], target: list[int]) -> bool:
    n = len(triplets)
    for mask in range(1, 1 << n):
        merged = [0, 0, 0]
        for i in range(n):
            if mask & (1 << i):
                for k in range(3):
                    merged[k] = max(merged[k], triplets[i][k])
        if merged == target:
            return True
    return False`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 16],
    watch: ['mask', 'bin(mask)', 'i', 'merged'],
    iterationColumns: ['mask', 'merged'],
  },
  watch: ['mask', 'i', 'merged'],
  iterationColumns: ['mask', 'merged'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const triplets = v.triplets as number[][];
    const mask = v.mask as number | undefined;
    const t = listOfLists('triplets', triplets, mask === undefined ? 'triplets' : `triplets (green: in subset ${mask.toString(2).padStart(triplets.length, '0')} in binary)`)!;
    if (mask !== undefined) mark(t, triplets.map((_, i) => [i, mask & (1 << i) ? 'match' : 'dim'] as [number, 'match' | 'dim']));
    const i = v.i as number | undefined;
    pointer(t, 'i', i !== undefined && i < triplets.length ? i : undefined, 'blue');
    const merged = v.merged as number[] | undefined;
    const m = merged ? array('merged', merged, 'merged (max at each position)') : undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(BRUTE_CODE, 'if (merged[0] === target[0]') && ctx.kind === 'test') message = ctx.cond ? { text: 'This subset merges into the target', tone: 'success' } : { text: `This subset merges into [${merged}], not the target`, tone: 'info' };
    return visual(ctx, [t, array('target', v.target as number[]), m], message);
  },
};

// ════════════════════════════ Solution 2: Greedy ════════════════════════════
const GREEDY_CODE = `function mergeTriplets(triplets, target) {
    const good = [false, false, false];
    for (const t of triplets) {
        if (t[0] > target[0] || t[1] > target[1] || t[2] > target[2]) {
            continue;
        }
        for (let k = 0; k < 3; k++) {
            if (t[k] === target[k]) {
                good[k] = true;
            }
        }
    }
    return good[0] && good[1] && good[2];
}`;

const greedy: SolutionSource = {
  name: 'Greedy',
  approach:
    'A triplet with a value above the target at any position can never be merged in: skip it. Every other triplet is safe, ' +
    'since merging it never pushes a value past the target. Merge them all, noting which positions reach the target value exactly. ' +
    'The answer is whether all three do.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'mergeTriplets',
  code: GREEDY_CODE,
  python: {
    functionName: 'merge_triplets',
    code: `def merge_triplets(triplets: list[list[int]], target: list[int]) -> bool:
    good = [False, False, False]
    for t in triplets:
        if t[0] > target[0] or t[1] > target[1] or t[2] > target[2]:
            continue
        for k in range(3):
            if t[k] == target[k]:
                good[k] = True
    return all(good)`,
    lines: [1, 2, 3, 4, 5, 7, 8, 9, 13],
    watch: ['t', 'k', 'good'],
    iterationColumns: ['t', 'good'],
  },
  watch: ['t', 'k', 'good'],
  iterationColumns: ['t', 'good'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const triplets = v.triplets as number[][];
    const target = v.target as number[];
    const at = ctx.loop?.line === lineOf(GREEDY_CODE, 'for (const t') ? ctx.loop.index : undefined;
    const list = listOfLists('triplets', triplets, 'triplets')!;
    pointer(list, 't', at, 'blue');
    lift(list, at);
    let message: Visual['message'];
    const tt = v.t as number[] | undefined;
    if (ctx.line === lineOf(GREEDY_CODE, 'if (t[0] > target[0]') && ctx.kind === 'test') {
      mark(list, [[at!, ctx.cond ? 'mismatch' : 'match']]);
      message = ctx.cond ? { text: `[${tt}] goes above the target somewhere: never use it`, tone: 'warning' } : { text: `[${tt}] is safe to merge`, tone: 'success' };
    }
    const tg = array('target', target);
    const good = v.good as boolean[] | undefined;
    if (good) mark(tg, good.map((g, k) => [k, g ? 'match' : 'compare'] as [number, 'match' | 'compare']));
    const k = v.k as number | undefined;
    if (k !== undefined && k < 3) {
      pointer(tg, 'k', k, 'orange');
      lift(tg, k);
    }
    return visual(ctx, [list, tg, good ? array('good', good, 'good (target value reached exactly)') : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const mergeTripletsToFormTargetTriplet = defineProblem({
  id: 'merge-triplets-to-form-target-triplet',
  title: 'Merge Triplets to Form Target Triplet',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/merge-triplets-to-form-target',
  description:
    'You are given a list of triplets [a, b, c] and a target triplet. Merging two triplets gives the max at each position. ' +
    'You may merge any of the triplets any number of times. Return true if you can form the target triplet.',
  solutions: [bruteForce, greedy],
});
