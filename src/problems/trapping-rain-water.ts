import type { SolutionSource, Visual } from '../types/trace';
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
    return visual(ctx, [h, left, right], message);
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
        message = { text: ctx.cond ? 'leftMax is lower: move l' : 'rightMax is lower or equal: move r', tone: 'info' };
      }
    }
    return visual(ctx, [h], message);
  },
};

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
