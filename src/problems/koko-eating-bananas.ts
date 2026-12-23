import type { ArrayVisual, SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, searchRange, visual } from './draw';

/*
 * Koko Eating Bananas (NeetCode 150 · Binary Search)
 * At speed k, a pile of p bananas takes ⌈p / k⌉ hours. Find the smallest k that finishes within h hours.
 * A faster speed never takes longer, so the speeds split into "too slow" then "fast enough". Two solutions:
 * - Try every speed: k = 1, 2, 3, … until it is fast enough (O(n · max))
 * - Binary search:   binary-search k in 1..max(piles) for the first fast-enough speed (O(n log max))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 4, 3, 2], 9], expected: 2 },
  { name: 'Example 2', args: [[25, 10, 23, 4], 4], expected: 25 },
];

/** piles, with the hours each pile takes at speed k under it, and a pointer on the pile being eaten. */
function pilesArray(ctx: StepContext, loopLine: number): ArrayVisual {
  const piles = ctx.vars.piles as number[];
  const k = ctx.vars.k as number | undefined;
  const a = array('piles', piles, k ? `piles (hours at k = ${k} below)` : 'piles');
  if (k) a.indexLabels = piles.map((p) => `${Math.ceil(p / k)}h`);
  if (ctx.loop?.line === loopLine) {
    const i = ctx.loop.index;
    pointer(a, 'p', i, 'blue');
    mark(a, range(0, Math.min(i, piles.length), 'done'));
    if (i < piles.length) {
      mark(a, [[i, 'active']]);
      lift(a, i);
    }
  }
  return a;
}

/** The speeds 1..max(piles), the range being searched. */
function speedsArray(ctx: StepContext): ArrayVisual {
  const max = Math.max(...(ctx.vars.piles as number[]));
  return array('speeds', Array.from({ length: max }, (_, i) => i + 1), 'speeds 1 … max(piles)');
}

function hoursMessage(ctx: StepContext): Visual['message'] {
  const hours = ctx.vars.hours as number;
  const h = ctx.vars.h as number;
  return hours <= h ? { text: `${hours} hours ≤ ${h}: fast enough`, tone: 'success' } : { text: `${hours} hours > ${h}: too slow`, tone: 'warning' };
}

// ════════════════════════════ Solution 1: Try every speed ════════════════════════════
const everySpeed: SolutionSource = {
  name: 'Try every speed',
  approach:
    'Start at k = 1 and add up the hours for every pile: ⌈p / k⌉ each. If the total fits in h, k is the answer, ' +
    'because every slower speed already failed. If not, try k + 1. With big piles this tries many speeds.',
  complexity: { time: 'O(n · m) for m = max(piles)', space: 'O(1)' },
  functionName: 'minEatingSpeed',
  code: `function minEatingSpeed(piles, h) {
    let k = 1;
    while (true) {
        let hours = 0;
        for (const p of piles) {
            hours += Math.ceil(p / k);
        }
        if (hours <= h) {
            return k;
        }
        k++;
    }
}`,
  python: {
    functionName: 'min_eating_speed',
    code: `import math


def min_eating_speed(piles: list[int], h: int) -> int:
    k = 1
    while True:
        hours = 0
        for p in piles:
            hours += math.ceil(p / k)
        if hours <= h:
            return k
        k += 1`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 8, 9, 11],
    watch: ['k', 'hours', 'h'],
    iterationColumns: ['k', 'hours'],
  },
  watch: ['k', 'hours', 'h'],
  iterationColumns: ['k', 'hours'],
  cases: CASES,
  visualize(ctx) {
    const s = speedsArray(ctx);
    const k = ctx.vars.k as number | undefined;
    if (k !== undefined) {
      pointer(s, 'k', k - 1, 'purple');
      mark(s, [...range(0, k - 1, 'mismatch'), [k - 1, ctx.line === 9 ? 'match' : 'compare']]);
    }
    const message = ctx.line === 8 && ctx.kind === 'test' ? hoursMessage(ctx) : undefined;
    return visual(ctx, [pilesArray(ctx, 5), { ...s, compact: true }], message);
  },
};

// ════════════════════════════ Solution 2: Binary search ════════════════════════════
const binary: SolutionSource = {
  name: 'Binary search',
  approach:
    'The answer is between 1 and max(piles): at max(piles) every pile takes one hour, and h is at least the number of piles. ' +
    'Try the middle speed k. If it is fast enough, remember it and look for a slower one (r = k - 1). ' +
    'If it is too slow, look faster (l = k + 1). Each check costs O(n), and there are O(log max) checks.',
  complexity: { time: 'O(n log m) for m = max(piles)', space: 'O(1)' },
  functionName: 'minEatingSpeed',
  code: `function minEatingSpeed(piles, h) {
    let l = 1;
    let r = Math.max(...piles);
    let res = r;
    while (l <= r) {
        const k = Math.floor((l + r) / 2);
        let hours = 0;
        for (const p of piles) {
            hours += Math.ceil(p / k);
        }
        if (hours <= h) {
            res = k;
            r = k - 1;
        } else {
            l = k + 1;
        }
    }
    return res;
}`,
  python: {
    functionName: 'min_eating_speed',
    code: `import math


def min_eating_speed(piles: list[int], h: int) -> int:
    l = 1
    r = max(piles)
    res = r
    while l <= r:
        k = (l + r) // 2
        hours = 0
        for p in piles:
            hours += math.ceil(p / k)
        if hours <= h:
            res = k
            r = k - 1
        else:
            l = k + 1
    return res`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 18],
    watch: ['k', 'hours', 'h', 'res'],
    iterationColumns: ['l', 'r', 'k', 'hours'],
  },
  watch: ['k', 'hours', 'h', 'res'],
  iterationColumns: ['l', 'r', 'k', 'hours'],
  cases: CASES,
  visualize(ctx) {
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const k = ctx.line >= 7 && ctx.line <= 15 ? (ctx.vars.k as number | undefined) : undefined;
    // The speeds array is 0-based: speed s is at index s - 1.
    const s = searchRange(speedsArray(ctx), l === undefined ? undefined : l - 1, r === undefined ? undefined : r - 1, k === undefined ? undefined : k - 1);
    const res = ctx.vars.res as number | undefined;
    if (res !== undefined && ctx.line > 4) mark(s, [[res - 1, 'match']]);
    const message = ctx.line === 11 && ctx.kind === 'test' ? hoursMessage(ctx) : undefined;
    return visual(ctx, [pilesArray(ctx, 8), { ...s, compact: true }], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const kokoEatingBananas = defineProblem({
  id: 'koko-eating-bananas',
  title: 'Koko Eating Bananas',
  difficulty: 'Medium',
  category: 'Binary Search',
  url: 'https://neetcode.io/problems/eating-bananas',
  description:
    'You are given an integer array piles where piles[i] is the number of bananas in the ith pile, and an integer h, ' +
    'the number of hours you have to eat all the bananas. You choose an eating rate of k bananas per hour. Each hour, you pick a pile ' +
    'and eat k bananas from it. If the pile has fewer than k bananas, you finish it but do not eat from another pile that hour. ' +
    'Return the minimum integer k such that you can eat all the bananas within h hours. h is at least the number of piles.',
  solutions: [everySpeed, binary],
});
