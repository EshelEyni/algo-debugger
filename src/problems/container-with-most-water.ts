import type { ContainerScene, SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Container With Most Water (NeetCode 150 · Two Pointers)
 * The water between bars i and j is min(heights[i], heights[j]) × (j - i). Two solutions:
 * - Brute force:  try every pair (O(n²))
 * - Two pointers: start with the widest pair, and always move the shorter bar inward (O(n))
 *
 * The bars are drawn as cells with their heights. The cells between the two bars are the water.
 * The extra animation (the container scene) draws them as real walls with water between two of them.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 7, 2, 5, 4, 7, 3, 6]], expected: 36 },
  { name: 'Example 2', args: [[2, 2, 2]], expected: 4 },
];

/** heights, with the two bars and the water between them. */
function bars(heights: number[], a: number | undefined, b: number | undefined, names: [string, string], best: boolean) {
  const arr = array('heights', heights);
  pointer(arr, names[0], a, 'blue');
  pointer(arr, names[1], b, 'orange');
  if (a !== undefined && b !== undefined && a < b && b < heights.length) {
    mark(arr, [...range(a + 1, b, 'active'), [a, best ? 'match' : 'compare'], [b, best ? 'match' : 'compare']]);
    lift(arr, a, b);
  }
  return arr;
}

function areaMessage(heights: number[], a: number, b: number): Visual['message'] {
  const h = Math.min(heights[a], heights[b]);
  return { text: `min(${heights[a]}, ${heights[b]}) × ${b - a} = ${h * (b - a)}`, tone: 'info' };
}

type Pair = [number, number];

const areaOf = (h: number[], [a, b]: Pair) => Math.min(h[a], h[b]) * (b - a);

/**
 * The container scene. `order` lists the pairs in the order the code tries them.
 * The code keeps only the best area, so the best pair is the first one with that area.
 */
function containerScene(ctx: StepContext, order: Iterable<Pair>, pair: Pair | undefined, extra: Partial<ContainerScene>): ContainerScene {
  const heights = ctx.vars.heights as number[];
  const total = (ctx.done ? ctx.returned : ctx.vars.best) as number | undefined;
  return {
    kind: 'container',
    heights,
    pair: ctx.done ? undefined : pair,
    best: total ? pairWith(heights, order, total) : undefined,
    total,
    finished: ctx.done,
    ...extra,
  };
}

/** The pairs that brute force tries. */
function* allPairs(h: number[]): Generator<Pair> {
  for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) yield [i, j];
}

/** The pairs that two pointers try: always move the shorter bar inward. */
function* pointerPairs(h: number[]): Generator<Pair> {
  let l = 0;
  let r = h.length - 1;
  while (l < r) {
    yield [l, r];
    if (h[l] <= h[r]) l++;
    else r--;
  }
}

/** The first pair with this area. */
function pairWith(h: number[], order: Iterable<Pair>, area: number): Pair | undefined {
  for (const p of order) if (areaOf(h, p) === area) return p;
  return undefined;
}

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Try every pair of bars i < j. The water level is the shorter bar, and the width is j - i. ' +
    'Keep the largest area. With n bars there are about n² / 2 pairs.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'maxArea',
  code: `function maxArea(heights) {
    let best = 0;
    for (let i = 0; i < heights.length; i++) {
        for (let j = i + 1; j < heights.length; j++) {
            const area = Math.min(heights[i], heights[j]) * (j - i);
            best = Math.max(best, area);
        }
    }
    return best;
}`,
  python: {
    functionName: 'max_area',
    code: `def max_area(heights: list[int]) -> int:
    best = 0
    for i in range(len(heights)):
        for j in range(i + 1, len(heights)):
            area = min(heights[i], heights[j]) * (j - i)
            best = max(best, area)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 9],
    watch: ['heights[i]', 'heights[j]', 'area', 'best'],
    iterationColumns: ['i', 'heights[i]', 'best'],
  },
  watch: ['heights[i]', 'heights[j]', 'area', 'best'],
  iterationColumns: ['i', 'heights[i]', 'best'],
  cases: CASES,
  visualize(ctx) {
    const heights = ctx.vars.heights as number[];
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const area = ctx.vars.area as number | undefined;
    const inPair = i !== undefined && j !== undefined && j < heights.length;
    const isBest = ctx.line === 6 && area !== undefined && area > (ctx.before.best as number);
    const a = bars(heights, i, inPair ? j : undefined, ['i', 'j'], isBest);
    let message: Visual['message'];
    if (inPair && ctx.line === 5) message = areaMessage(heights, i!, j!);
    if (isBest) message = { text: `New best: ${area}`, tone: 'success' };
    const scene = containerScene(ctx, allPairs(heights), inPair && i! < j! ? [i!, j!] : undefined, {
      area: inPair && (ctx.line === 5 || ctx.line === 6) ? areaOf(heights, [i!, j!]) : undefined,
      pointers: a.pointers,
    });
    return visual(ctx, [a], message, scene);
  },
};

// ════════════════════════════ Solution 2: Two pointers ════════════════════════════
const twoPointers: SolutionSource = {
  name: 'Two pointers',
  approach:
    'Start with the widest container: l at the first bar, r at the last. Every move makes it narrower, ' +
    'so the only hope for more water is a taller short side. Moving the taller bar can never help, because the shorter bar still caps the level. ' +
    'So always move the shorter bar inward.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'maxArea',
  code: `function maxArea(heights) {
    let l = 0;
    let r = heights.length - 1;
    let best = 0;
    while (l < r) {
        const area = Math.min(heights[l], heights[r]) * (r - l);
        best = Math.max(best, area);
        if (heights[l] <= heights[r]) {
            l++;
        } else {
            r--;
        }
    }
    return best;
}`,
  python: {
    functionName: 'max_area',
    code: `def max_area(heights: list[int]) -> int:
    l = 0
    r = len(heights) - 1
    best = 0
    while l < r:
        area = min(heights[l], heights[r]) * (r - l)
        best = max(best, area)
        if heights[l] <= heights[r]:
            l += 1
        else:
            r -= 1
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14],
    watch: ['heights[l]', 'heights[r]', 'area', 'best'],
    iterationColumns: ['l', 'r', 'area', 'best'],
  },
  watch: ['heights[l]', 'heights[r]', 'area', 'best'],
  iterationColumns: ['l', 'r', 'area', 'best'],
  cases: CASES,
  visualize(ctx) {
    const heights = ctx.vars.heights as number[];
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    const area = ctx.vars.area as number | undefined;
    const isBest = ctx.line === 7 && area !== undefined && area > (ctx.before.best as number);
    const a = bars(heights, l, r, ['l', 'r'], isBest);
    if (l !== undefined && r !== undefined) mark(a, [...range(0, l, 'done'), ...range(r + 1, heights.length, 'done')]);
    let message: Visual['message'];
    if (l !== undefined && r !== undefined && l < r && ctx.line === 6) message = areaMessage(heights, l, r);
    if (isBest) message = { text: `New best: ${area}`, tone: 'success' };
    if (ctx.line === 8 && ctx.kind === 'test' && l !== undefined && r !== undefined) {
      message = { text: ctx.cond ? `Left bar ${heights[l]} is shorter: move l right` : `Right bar ${heights[r]} is shorter: move r left`, tone: 'info' };
    }
    const open = l !== undefined && r !== undefined && l < r;
    const scene = containerScene(ctx, pointerPairs(heights), open ? [l, r] : undefined, {
      area: open && ctx.line >= 6 && ctx.line <= 8 ? areaOf(heights, [l, r]) : undefined,
      faded: l !== undefined && r !== undefined && !ctx.done ? heights.map((_, k) => k).filter((k) => k < l || k > r) : [],
      pointers: a.pointers,
    });
    return visual(ctx, [a], message, scene);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const containerWithMostWater = defineProblem({
  id: 'container-with-most-water',
  title: 'Container With Most Water',
  difficulty: 'Medium',
  category: 'Two Pointers',
  url: 'https://neetcode.io/problems/max-water-container',
  description:
    'You are given an integer array heights where heights[i] is the height of the ith bar. ' +
    'You may choose any two bars to form a container. Return the maximum amount of water a container can store.',
  solutions: [bruteForce, twoPointers],
});
