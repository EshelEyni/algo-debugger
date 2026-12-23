import type { RainScene, SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Trapping Rain Water (NeetCode 150 · Two Pointers)
 * The water above bar i is min(tallest bar on its left, tallest bar on its right) - height[i]
 * (the bar itself counts on both sides, so this is never negative). Two solutions:
 * - Prefix and suffix max: store both maxes in arrays, then add up the water (O(n) space)
 * - Two pointers:          walk in from both ends, and always move the side with the lower max (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[0, 2, 0, 3, 1, 0, 1, 3, 2, 1]], expected: 9 },
  { name: 'Deep pool', args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
];

/*
 * The rain scene (the optional extra animation). It shows only the water the code has added so far.
 * The water of a column is what the code adds for it: the lower wall minus the bar.
 */
function rainScene(height: number[], filled: (k: number) => number | undefined, extra: Partial<RainScene>): RainScene {
  const water = height.map((_, k) => Math.max(0, filled(k) ?? 0));
  return { kind: 'rain', heights: height, water, ...extra };
}

/** The tallest bar from 0 to k: the left wall the two-pointer code used for column k. */
const maxUpTo = (h: number[], k: number) => Math.max(...h.slice(0, k + 1));
/** The tallest bar from k to the end: the right wall the two-pointer code used for column k. */
const maxFrom = (h: number[], k: number) => Math.max(...h.slice(k));

// ════════════════════════════ Solution 1: Prefix and suffix max ════════════════════════════
const prefixSuffix: SolutionSource = {
  name: 'Prefix and suffix max',
  approach:
    'leftMax[i] is the tallest bar from the start up to i. rightMax[i] is the tallest bar from i to the end. ' +
    'Water fills up to the lower of the two walls, so the water above bar i is min(leftMax[i], rightMax[i]) - height[i]. ' +
    'Fill leftMax left to right, rightMax right to left, then add up the water.',
  complexity: { time: 'O(n)', space: 'O(n) for the two arrays' },
  functionName: 'trap',
  code: `function trap(height) {
    const n = height.length;
    const leftMax = new Array(n).fill(0);
    const rightMax = new Array(n).fill(0);
    leftMax[0] = height[0];
    for (let i = 1; i < n; i++) {
        leftMax[i] = Math.max(leftMax[i - 1], height[i]);
    }
    rightMax[n - 1] = height[n - 1];
    for (let i = n - 2; i >= 0; i--) {
        rightMax[i] = Math.max(rightMax[i + 1], height[i]);
    }
    let water = 0;
    for (let i = 0; i < n; i++) {
        water += Math.min(leftMax[i], rightMax[i]) - height[i];
    }
    return water;
}`,
  python: {
    functionName: 'trap',
    approach:
      'left_max[i] is the tallest bar from the start up to i. right_max[i] is the tallest bar from i to the end. ' +
      'Water fills up to the lower of the two walls, so the water above bar i is min(left_max[i], right_max[i]) - height[i]. ' +
      'Fill left_max left to right, right_max right to left, then add up the water.',
    complexity: { time: 'O(n)', space: 'O(n) for the two lists' },
    code: `def trap(height: list[int]) -> int:
    n = len(height)
    left_max = [0] * n
    right_max = [0] * n
    left_max[0] = height[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], height[i])
    right_max[n - 1] = height[n - 1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], height[i])
    water = 0
    for i in range(n):
        water += min(left_max[i], right_max[i]) - height[i]
    return water`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 14, 15, 17],
    vars: { left_max: 'leftMax', right_max: 'rightMax' },
    watch: ['height[i]', 'left_max[i]', 'right_max[i]', 'water'],
    iterationColumns: ['i', 'height[i]', 'left_max[i]', 'right_max[i]'],
  },
  watch: ['height[i]', 'leftMax[i]', 'rightMax[i]', 'water'],
  iterationColumns: ['i', 'height[i]', 'leftMax[i]', 'rightMax[i]'],
  cases: CASES,
  visualize(ctx) {
    const height = ctx.vars.height as number[];
    const i = ctx.vars.i as number | undefined;
    const loop = ctx.loop?.line;
    const at = loop === 6 || loop === 10 || loop === 14 ? i : undefined;
    const h = pointer(array('height', height), 'i', at, 'blue');
    const left = ctx.vars.leftMax ? array('leftMax', ctx.vars.leftMax as number[]) : undefined;
    const right = ctx.vars.rightMax ? array('rightMax', ctx.vars.rightMax as number[]) : undefined;
    let message: Visual['message'];
    if (at !== undefined && at >= 0 && at < height.length) {
      lift(h, at);
      if (loop === 6 && left) {
        pointer(left, 'i', at, 'blue');
        mark(left, [...range(0, at, 'done'), [at, 'match']]);
      }
      if (loop === 10 && right) {
        pointer(right, 'i', at, 'blue');
        mark(right, [...range(at + 1, height.length, 'done'), [at, 'match']]);
      }
      if (loop === 14 && left && right) {
        for (const x of [left, right]) pointer(x, 'i', at, 'blue');
        mark(left, [[at, 'compare']]);
        mark(right, [[at, 'compare']]);
        if (ctx.line === 15) {
          const level = Math.min(left.values[at] as number, right.values[at] as number);
          message = { text: `min(${left.values[at]}, ${right.values[at]}) - ${height[at]} = ${level - height[at]}`, tone: 'info' };
        }
      }
    }
    // Water is added in the last loop: columns before i are done, and line 15 adds column i.
    const lm = ctx.vars.leftMax as number[] | undefined;
    const rm = ctx.vars.rightMax as number[] | undefined;
    const summing = loop === 14 || ctx.line === 17 || ctx.done;
    const doneUpTo = ctx.line === 17 || ctx.done ? height.length : summing && i !== undefined ? i : 0;
    const level = (k: number) => (lm && rm ? Math.min(lm[k], rm[k]) - height[k] : undefined);
    const scene = rainScene(height, (k) => (k < doneUpTo ? level(k) : undefined), {
      total: (ctx.done ? ctx.returned : ctx.vars.water) as number | undefined,
      pointers: at !== undefined ? [{ name: 'i', index: at, color: 'blue' }] : [],
    });
    // Both arrays, under the bars. leftMax fills from the left in the first loop, rightMax from the right in the second.
    const n = height.length;
    const leftReady = ctx.line <= 5 ? 0 : loop === 6 ? at! : n;
    const rightReady = ctx.line <= 9 ? n : loop === 10 ? at! + 1 : 0;
    const working = (here: number, first: number) => {
      if (ctx.line === first) return [first === 5 ? 0 : n - 1];
      return at !== undefined && at >= 0 && at < n && (loop === here || loop === 14) ? [at] : [];
    };
    scene.rows = [
      { name: 'leftMax', values: lm, ready: height.map((_, k) => k).slice(0, leftReady), active: working(6, 5), color: 'green' },
      { name: 'rightMax', values: rm, ready: height.map((_, k) => k).slice(rightReady), active: working(10, 9), color: 'orange' },
    ];
    if (summing && ctx.line === 15 && at !== undefined) {
      scene.water[at] = Math.max(0, level(at) ?? 0);
      scene.filling = [at];
      // The two walls of this column, drawn over it.
      if (lm && rm) {
        scene.levels = [
          { name: 'leftMax', value: lm[at], from: at, to: at, color: 'green' },
          { name: 'rightMax', value: rm[at], from: at, to: at, color: 'orange' },
        ];
      }
    } else if (loop === 6 && at !== undefined && lm) {
      scene.levels = [{ name: 'leftMax', value: lm[at - 1], from: 0, to: at - 1, color: 'green' }];
    } else if (loop === 10 && at !== undefined && rm) {
      scene.levels = [{ name: 'rightMax', value: rm[at + 1], from: at + 1, to: height.length - 1, color: 'orange' }];
    }
    return visual(ctx, [h, left, right], message, scene);
  },
};

// ════════════════════════════ Solution 2: Two pointers ════════════════════════════
const twoPointers: SolutionSource = {
  name: 'Two pointers',
  approach:
    'Keep l and r at both ends, with leftMax and rightMax the tallest bars seen from each side. ' +
    'If leftMax < rightMax, the left side is the limit: some bar on the right is at least as tall, so the water at l+1 is leftMax - height. ' +
    'Move l, update leftMax, and add the water. Otherwise do the same from the right. No arrays are needed.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'trap',
  code: `function trap(height) {
    let l = 0;
    let r = height.length - 1;
    let leftMax = height[l];
    let rightMax = height[r];
    let water = 0;
    while (l < r) {
        if (leftMax < rightMax) {
            l++;
            leftMax = Math.max(leftMax, height[l]);
            water += leftMax - height[l];
        } else {
            r--;
            rightMax = Math.max(rightMax, height[r]);
            water += rightMax - height[r];
        }
    }
    return water;
}`,
  python: {
    functionName: 'trap',
    approach:
      'Keep l and r at both ends, with left_max and right_max the tallest bars seen from each side. ' +
      'If left_max < right_max, the left side is the limit: some bar on the right is at least as tall. ' +
      'Move l, update left_max, and add left_max - height[l]. Otherwise do the same from the right. No lists are needed.',
    code: `def trap(height: list[int]) -> int:
    l = 0
    r = len(height) - 1
    left_max = height[l]
    right_max = height[r]
    water = 0
    while l < r:
        if left_max < right_max:
            l += 1
            left_max = max(left_max, height[l])
            water += left_max - height[l]
        else:
            r -= 1
            right_max = max(right_max, height[r])
            water += right_max - height[r]
    return water`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18],
    vars: { left_max: 'leftMax', right_max: 'rightMax' },
    watch: ['left_max', 'right_max', 'water'],
    iterationColumns: ['l', 'r', 'left_max', 'right_max', 'water'],
  },
  watch: ['leftMax', 'rightMax', 'water'],
  iterationColumns: ['l', 'r', 'leftMax', 'rightMax', 'water'],
  cases: CASES,
  visualize(ctx) {
    const height = ctx.vars.height as number[];
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const h = array('height', height);
    pointer(h, 'l', l, 'blue');
    pointer(h, 'r', r, 'orange');
    let message: Visual['message'];
    if (l !== undefined && r !== undefined) {
      mark(h, [...range(0, l, 'done'), ...range(r + 1, height.length, 'done')]);
      if (ctx.line === 11) {
        mark(h, [[l, 'match']]);
        lift(h, l);
        message = { text: `Water at ${l}: ${ctx.vars.leftMax} - ${height[l]} = ${(ctx.vars.leftMax as number) - height[l]}`, tone: 'info' };
      }
      if (ctx.line === 15) {
        mark(h, [[r, 'match']]);
        lift(h, r);
        message = { text: `Water at ${r}: ${ctx.vars.rightMax} - ${height[r]} = ${(ctx.vars.rightMax as number) - height[r]}`, tone: 'info' };
      }
      if (ctx.line === 8 && ctx.kind === 'test') {
        message = { text: ctx.cond ? 'The left max is lower: move l' : 'The right max is lower or equal: move r', tone: 'info' };
      }
    }
    return visual(ctx, [h], message, twoPointerRain(ctx.line, height, l, r, ctx.vars, ctx.done ? (ctx.returned as number) : undefined));
  },
};

/**
 * Rain for the two-pointer solution. Columns 0..l and r..n-1 are done, except the column that
 * lines 10-11 (left) or 14-15 (right) are adding right now: that one fills on line 11 or 15.
 */
function twoPointerRain(
  line: number,
  height: number[],
  l: number | undefined,
  r: number | undefined,
  vars: Record<string, unknown>,
  returned: number | undefined,
): RainScene {
  if (l === undefined || r === undefined) return rainScene(height, () => undefined, {});
  const leftBusy = line === 10 || line === 11;
  const rightBusy = line === 14 || line === 15;
  const filled = (k: number) => {
    if (k < l || (k === l && !leftBusy)) return maxUpTo(height, k) - height[k];
    if (k > r || (k === r && !rightBusy)) return maxFrom(height, k) - height[k];
    if (k === l && line === 11) return (vars.leftMax as number) - height[k];
    if (k === r && line === 15) return (vars.rightMax as number) - height[k];
    return undefined;
  };
  const scene = rainScene(height, filled, {
    total: returned ?? (vars.water as number | undefined),
    pointers: [
      { name: 'l', index: l, color: 'blue' },
      { name: 'r', index: r, color: 'orange' },
    ],
  });
  if (line === 11) scene.filling = [l];
  if (line === 15) scene.filling = [r];
  const levels: NonNullable<RainScene['levels']> = [];
  if (typeof vars.leftMax === 'number') levels.push({ name: 'leftMax', value: vars.leftMax, from: 0, to: l, color: 'blue' });
  if (typeof vars.rightMax === 'number') levels.push({ name: 'rightMax', value: vars.rightMax, from: r, to: height.length - 1, color: 'orange' });
  scene.levels = levels;
  return scene;
}

// ════════════════════════════════ The problem ════════════════════════════════
export const trappingRainWater = defineProblem({
  id: 'trapping-rain-water',
  title: 'Trapping Rain Water',
  difficulty: 'Hard',
  category: 'Two Pointers',
  url: 'https://neetcode.io/problems/trapping-rain-water',
  description:
    'You are given an array of non-negative integers height which represent an elevation map. Each value height[i] ' +
    'is the height of a bar, which has a width of 1. Return the maximum area of water that can be trapped between the bars.',
  solutions: [prefixSuffix, twoPointers],
});
