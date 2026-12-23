import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, visual } from './draw';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Last Stone Weight (NeetCode 150 · Heap / Priority Queue)
 * Each turn, smash the two heaviest stones y ≥ x. If they differ, a stone of weight y - x is left.
 *
 * Two solutions:
 * - Sort every round: sort the pile, take the two last stones (O(n² log n))
 * - Max-heap:         the heaviest stone is always on top (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[2, 3, 6, 2, 4]], expected: 1 },
  { name: 'Example 2', args: [[1, 2]], expected: 1 },
  { name: 'Nothing left', args: [[3, 3, 5, 5]], expected: 0 },
];

function smashMessage(v: Record<string, Value>): Visual['message'] {
  return v.y === v.x
    ? { text: `${v.y} and ${v.x} are equal: both are destroyed`, tone: 'warning' }
    : { text: `Smash ${v.y} and ${v.x}: a stone of ${(v.y as number) - (v.x as number)} is left`, tone: 'info' };
}

// ════════════════════════════ Solution 1: Sort every round ════════════════════════════
const sortRounds: SolutionSource = {
  name: 'Sort every round',
  approach:
    'Each round, sort the pile, so the two heaviest stones are the last two. Pop them as y and x. If y > x, push back y - x. ' +
    'Sorting every round costs O(n log n), and there are up to n rounds.',
  complexity: { time: 'O(n² log n)', space: 'O(n)' },
  functionName: 'lastStoneWeight',
  code: `function lastStoneWeight(stones) {
    const pile = [...stones];
    while (pile.length > 1) {
        pile.sort((a, b) => a - b);
        const y = pile.pop();
        const x = pile.pop();
        if (y > x) {
            pile.push(y - x);
        }
    }
    return pile.length === 1 ? pile[0] : 0;
}`,
  python: {
    functionName: 'last_stone_weight',
    code: `def last_stone_weight(stones: list[int]) -> int:
    pile = stones.copy()
    while len(pile) > 1:
        pile.sort()
        y = pile.pop()
        x = pile.pop()
        if y > x:
            pile.append(y - x)
    return pile[0] if pile else 0`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 11],
    approach:
      'Each round, sort the pile, so the two heaviest stones are the last two. Pop them as y and x. If y > x, append y - x. ' +
      'Sorting every round costs O(n log n), and there are up to n rounds.',
    watch: ['pile', 'y', 'x'],
    iterationColumns: ['pile', 'y', 'x'],
  },
  watch: ['pile', 'y', 'x'],
  iterationColumns: ['pile', 'y', 'x'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const pile = v.pile as number[] | undefined;
    const a = pile ? array('pile', pile) : undefined;
    let message: Visual['message'];
    if (a && ctx.line === 5) {
      const n = pile!.length;
      mark(a, [[n - 1, 'compare'], [n - 2, 'compare']]);
      lift(a, n - 1, n - 2);
      message = { text: `The two heaviest: ${pile![n - 1]} and ${pile![n - 2]}`, tone: 'info' };
    }
    if (ctx.line === 7 && ctx.kind === 'test') message = smashMessage(v);
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Max-heap ════════════════════════════
const maxHeap: SolutionSource = {
  name: 'Max-heap',
  approach:
    'Put every stone in a max-heap, so the heaviest is on top. Each round pops the top two (y, then x). ' +
    'If y > x, push y - x. Each push or pop costs O(log n).',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'lastStoneWeight',
  code: `function lastStoneWeight(stones) {
    const heap = [];
    const before = (a, b) => a > b;
    for (const s of stones) {
        heapPush(heap, s, before);
    }
    while (heap.length > 1) {
        const y = heapPop(heap, before);
        const x = heapPop(heap, before);
        if (y > x) {
            heapPush(heap, y - x, before);
        }
    }
    return heap.length === 1 ? heap[0] : 0;
}${HEAP_CODE}`,
  python: {
    functionName: 'last_stone_weight',
    approach:
      'Put every stone in a max-heap, so the heaviest is on top. Each round pops the top two (y, then x). ' +
      'If y > x, push y - x. Each push or pop costs O(log n). heapq has only a min-heap, so the heap stores negative weights: ' +
      'the heaviest stone is the smallest number. heapify turns the whole list into a heap in O(n).',
    code: `import heapq


def last_stone_weight(stones: list[int]) -> int:
    heap = [-s for s in stones]  # max-heap: holds negative weights
    heapq.heapify(heap)
    while len(heap) > 1:
        y = -heapq.heappop(heap)
        x = -heapq.heappop(heap)
        if y > x:
            heapq.heappush(heap, -(y - x))
    return -heap[0] if heap else 0`,
    lines: [0, 0, 0, 1, 2, 5, 7, 8, 9, 10, 11, 14],
    convert: (v) => (v.heap ? { ...v, heap: (v.heap as number[]).map((x) => -x) } : v),
    watch: ['-heap[0] if heap else None', 'y', 'x'],
    iterationColumns: ['heap', 'y', 'x'],
  },
  watch: ['heap[0]', 'y', 'x'],
  iterationColumns: ['heap', 'y', 'x'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if (ctx.line === 10 && ctx.kind === 'test') message = smashMessage(v);
    return visual(ctx, drawHeap('heap', v.heap as Value[], 'max-heap (top = the heaviest stone)'), message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const lastStoneWeight = defineProblem({
  id: 'last-stone-weight',
  title: 'Last Stone Weight',
  difficulty: 'Easy',
  category: 'Heap / Priority Queue',
  url: 'https://neetcode.io/problems/last-stone-weight',
  description:
    'You are given an array of stone weights. Each turn, take the two heaviest stones, x ≤ y, and smash them together. ' +
    'If x == y, both are destroyed. Otherwise x is destroyed and y becomes y - x. ' +
    'Return the weight of the last stone left, or 0 if none is left.',
  solutions: [sortRounds, maxHeap],
});
