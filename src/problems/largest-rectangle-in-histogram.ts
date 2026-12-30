import type { HistogramRect, HistogramScene, SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Largest Rectangle in Histogram (NeetCode 150 · Stack)
 * A rectangle over bars i..j is as tall as the shortest bar in it. Two solutions:
 * - Brute force:     for each start i, extend to the right and track the shortest bar (O(n²))
 * - Monotonic stack: keep bars with rising heights; a lower bar ends the rectangles of the taller bars on the stack (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[7, 1, 7, 2, 2, 4]], expected: 8 },
  { name: 'Example 2', args: [[1, 3, 7]], expected: 7 },
];

const areaOf = (r: HistogramRect) => r.height * (r.to - r.from + 1);

/**
 * The histogram scene (the optional extra animation). `order` lists the rectangles in the order the code tries them.
 * The code keeps only the best area, so the best rectangle is the first one with that area.
 */
function histogramScene(ctx: StepContext, order: Iterable<HistogramRect>, extra: Partial<HistogramScene>): HistogramScene {
  const total = (ctx.done ? ctx.returned : ctx.vars.best) as number | undefined;
  let best: HistogramRect | undefined;
  if (total) {
    for (const r of order) {
      if (areaOf(r) !== total) continue;
      best = r;
      break;
    }
  }
  return { kind: 'histogram', heights: ctx.vars.heights as number[], best, total, finished: ctx.done, ...extra };
}

/** The rectangles that brute force tries. */
function* allRects(h: number[]): Generator<HistogramRect> {
  for (let from = 0; from < h.length; from++) {
    let height = h[from];
    for (let to = from; to < h.length; to++) {
      height = Math.min(height, h[to]);
      yield { from, to, height };
    }
  }
}

/** The rectangles that the stack tries: one for each pop. */
function* poppedRects(h: number[]): Generator<HistogramRect> {
  const stack: number[] = [];
  for (let i = 0; i <= h.length; i++) {
    while (stack.length > 0 && h[stack[stack.length - 1]] >= (h[i] ?? 0)) {
      const height = h[stack.pop()!];
      yield { from: (stack[stack.length - 1] ?? -1) + 1, to: i - 1, height };
    }
    stack.push(i);
  }
}

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Try every range of bars i..j. Its rectangle is as tall as its shortest bar, minH, and j - i + 1 wide. ' +
    'Grow j one bar at a time and update minH as you go, so each range costs O(1). There are about n² / 2 ranges.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'largestRectangleArea',
  code: `function largestRectangleArea(heights) {
    let best = 0;
    for (let i = 0; i < heights.length; i++) {
        let minH = heights[i];
        for (let j = i; j < heights.length; j++) {
            minH = Math.min(minH, heights[j]);
            best = Math.max(best, minH * (j - i + 1));
        }
    }
    return best;
}`,
  python: {
    functionName: 'largest_rectangle_area',
    approach:
      'Try every range of bars i..j. Its rectangle is as tall as its shortest bar, min_h, and j - i + 1 wide. ' +
      'Grow j one bar at a time and update min_h as you go, so each range costs O(1). There are about n² / 2 ranges.',
    code: `def largest_rectangle_area(heights: list[int]) -> int:
    best = 0
    for i in range(len(heights)):
        min_h = heights[i]
        for j in range(i, len(heights)):
            min_h = min(min_h, heights[j])
            best = max(best, min_h * (j - i + 1))
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 10],
    vars: { min_h: 'minH' },
    watch: ['min_h', 'j - i + 1', 'min_h * (j - i + 1)', 'best'],
    iterationColumns: ['i', 'heights[i]', 'best'],
  },
  watch: ['minH', 'j - i + 1', 'minH * (j - i + 1)', 'best'],
  iterationColumns: ['i', 'heights[i]', 'best'],
  cases: CASES,
  visualize(ctx) {
    const heights = ctx.vars.heights as number[];
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const a = array('heights', heights);
    pointer(a, 'i', i, 'blue');
    let message: Visual['message'];
    if (i !== undefined && j !== undefined && ctx.loop?.line === 5 && j < heights.length) {
      pointer(a, 'j', j, 'orange');
      mark(a, range(i, j + 1, 'active'));
      lift(a, j);
      if (ctx.line === 7) {
        const area = (ctx.vars.minH as number) * (j - i + 1);
        message = { text: `${ctx.vars.minH} × ${j - i + 1} = ${area}`, tone: area > (ctx.vars.best as number) ? 'success' : 'info' };
      }
    }
    // Line 5 moves j. The rectangle grows to j on line 6, and line 7 works out its area.
    let rect: HistogramRect | undefined;
    if (i !== undefined && j !== undefined && ctx.loop?.line === 5 && j < heights.length) {
      const to = ctx.line === 5 ? j - 1 : j;
      if (to >= i) rect = { from: i, to, height: ctx.vars.minH as number };
    }
    const scene = histogramScene(ctx, allRects(heights), {
      rect,
      area: rect && ctx.line === 7 ? areaOf(rect) : undefined,
      pointers: a.pointers,
    });
    return visual(ctx, [a], message, scene);
  },
};

// ════════════════════════════ Solution 2: Monotonic stack ════════════════════════════
const monotonicStack: SolutionSource = {
  name: 'Monotonic stack',
  approach:
    'The stack holds indexes of bars with rising heights. When bar i is not taller than the top bar, the top bar cannot stretch past i. ' +
    'Pop it. Its rectangle reaches right up to i - 1, and left past every bar down to the new top of the stack (or the start). ' +
    'So its width is i - left - 1. At the end, a height-0 bar pops everything that is left. Each bar is pushed and popped once.',
  complexity: { time: 'O(n)', space: 'O(n) for the stack' },
  functionName: 'largestRectangleArea',
  code: `function largestRectangleArea(heights) {
    const stack = [];
    let best = 0;
    for (let i = 0; i <= heights.length; i++) {
        const h = i === heights.length ? 0 : heights[i];
        while (stack.length > 0 && heights[stack[stack.length - 1]] >= h) {
            const top = stack.pop();
            const left = stack.length === 0 ? -1 : stack[stack.length - 1];
            best = Math.max(best, heights[top] * (i - left - 1));
        }
        stack.push(i);
    }
    return best;
}`,
  python: {
    functionName: 'largest_rectangle_area',
    code: `def largest_rectangle_area(heights: list[int]) -> int:
    stack = []
    best = 0
    for i in range(len(heights) + 1):
        h = heights[i] if i < len(heights) else 0
        while stack and heights[stack[-1]] >= h:
            top = stack.pop()
            left = stack[-1] if stack else -1
            best = max(best, heights[top] * (i - left - 1))
        stack.append(i)
    return best`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13],
    watch: ['h', 'stack', 'heights[top]', 'i - left - 1'],
    iterationColumns: ['i', 'h', 'stack', 'best'],
  },
  watch: ['h', 'stack', 'heights[top]', 'i - left - 1'],
  iterationColumns: ['i', 'h', 'stack', 'best'],
  cases: CASES,
  visualize(ctx) {
    const heights = ctx.vars.heights as number[];
    const i = ctx.vars.i as number | undefined;
    const stack = ctx.vars.stack as number[] | undefined;
    const a = array('heights', heights);
    // i runs one past the end (i = n is the extra height-0 bar), and the loop ends at n + 1.
    pointer(a, 'i', i !== undefined && i <= heights.length ? i : undefined, 'blue');
    let message: Visual['message'];
    if (stack) mark(a, stack.filter((k) => k < heights.length).map((k): [number, 'compare'] => [k, 'compare']));
    if (i !== undefined && i < heights.length) lift(a, i);
    if (ctx.line === 9 && i !== undefined) {
      // The rectangle of the bar just popped: from left + 1 to i - 1.
      const top = ctx.vars.top as number;
      const left = ctx.vars.left as number;
      mark(a, [...range(left + 1, i, 'active'), [top, 'match']]);
      lift(a, top);
      const area = heights[top] * (i - left - 1);
      message = { text: `${heights[top]} × ${i - left - 1} = ${area}`, tone: area > (ctx.vars.best as number) ? 'success' : 'info' };
    }
    // The stack holds indexes. Under each one: the height it points to (the extra bar at i = n has height 0).
    let st;
    if (stack) st = { ...array('stack', stack), ids: stack.map(String), below: { label: 'in heights', values: stack.map((k) => heights[k] ?? 0) } };
    // The popped bar is green. Line 8 finds the left edge, so the rectangle appears there. Line 9 works out its area.
    const popped = ctx.line >= 7 && ctx.line <= 9 ? (ctx.vars.top as number | undefined) : undefined;
    const edge = ctx.line === 8 || ctx.line === 9 ? (ctx.vars.left as number | undefined) : undefined;
    const rect = popped !== undefined && edge !== undefined && i !== undefined ? { from: edge + 1, to: i - 1, height: heights[popped] } : undefined;
    const pointers = [...(a.pointers ?? [])];
    if (popped !== undefined) pointers.push({ name: 'top', index: popped, color: 'green' });
    if (edge !== undefined) pointers.push({ name: 'left', index: edge, color: 'orange' });
    const scene = histogramScene(ctx, poppedRects(heights), {
      rect,
      area: rect && ctx.line === 9 ? areaOf(rect) : undefined,
      stack: stack ?? [],
      popped,
      pointers,
    });
    return visual(ctx, [a, st], message, scene);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const largestRectangleInHistogram = defineProblem({
  id: 'largest-rectangle-in-histogram',
  title: 'Largest Rectangle in Histogram',
  difficulty: 'Hard',
  category: 'Stack',
  url: 'https://neetcode.io/problems/largest-rectangle-in-histogram',
  description:
    'You are given an array of integers heights where heights[i] represents the height of a bar. The width of each bar is 1. ' +
    'Return the area of the largest rectangle that can be formed among the bars.',
  solutions: [bruteForce, monotonicStack],
});
