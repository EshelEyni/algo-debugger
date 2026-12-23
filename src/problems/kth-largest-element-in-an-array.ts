import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem, occurrenceIds } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Kth Largest Element in an Array (NeetCode 150 · Heap / Priority Queue)
 * Two solutions:
 * - Min-heap of size k: keep the k largest values seen; the smallest of them, on top, is the answer (O(n log k))
 * - Quickselect:        partition around a pivot like quicksort, but keep only the side that holds the answer (O(n) on average)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[2, 3, 1, 5, 4], 2], expected: 4 },
  { name: 'Example 2', args: [[2, 3, 1, 1, 5, 5, 4], 3], expected: 4 },
];

// ════════════════════════════ Solution 1: Min-heap of size k ════════════════════════════
const heapK: SolutionSource = {
  name: 'Min-heap of size k',
  approach:
    'Go through the numbers and keep the k largest so far in a min-heap. Push each number; when the heap holds k + 1, pop the top, ' +
    'the smallest, which can not be among the k largest. At the end, the top is the k-th largest.',
  complexity: { time: 'O(n log k)', space: 'O(k)' },
  functionName: 'findKthLargest',
  code: `function findKthLargest(nums, k) {
    const heap = [];
    const before = (a, b) => a < b;
    for (const x of nums) {
        heapPush(heap, x, before);
        if (heap.length > k) {
            heapPop(heap, before);
        }
    }
    return heap[0];
}${HEAP_CODE}`,
  python: {
    functionName: 'find_kth_largest',
    approach:
      'Go through the numbers and keep the k largest so far in a min-heap. Push each number; when the heap holds k + 1, pop the top, ' +
      'the smallest, which can not be among the k largest. At the end, the top is the k-th largest. ' +
      'heapq works on a plain list and is always a min-heap, so heap[0] is the top. heapq.nlargest(k, nums)[-1] gives the same answer in one line.',
    code: `import heapq


def find_kth_largest(nums: list[int], k: int) -> int:
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    lines: [0, 0, 0, 1, 2, 4, 5, 6, 7, 10],
    watch: ['x', 'heap[0] if heap else None', 'len(heap)'],
    iterationColumns: ['x', 'heap'],
  },
  watch: ['x', 'heap[0]', 'heap.length'],
  iterationColumns: ['x', 'heap'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = array('nums', v.nums as Value[]);
    if (ctx.loop?.line === 4) {
      mark(nums, [...range(0, ctx.loop.index, 'done'), [ctx.loop.index, 'active']]);
      lift(nums, ctx.loop.index);
    }
    let message: Visual['message'];
    if (ctx.line === 7) message = { text: `${(v.heap as Value[]).length} values: drop the smallest, ${(v.heap as Value[])[0]}`, tone: 'warning' };
    return visual(ctx, [nums, ...drawHeap('heap', v.heap as Value[], 'min-heap of the k largest (top = the answer)')], message);
  },
};

// ════════════════════════════ Solution 2: Quickselect ════════════════════════════
const quickselect: SolutionSource = {
  name: 'Quickselect',
  approach:
    'In sorted order, the k-th largest sits at index target = n - k. Partition nums[lo..hi] around the pivot nums[hi]: ' +
    'move every value ≤ pivot to the front (p counts them), then put the pivot at p. Now the pivot is in its sorted place. ' +
    'If p is the target, done. Otherwise keep only the side that contains the target. On average each round removes a constant part of the range.',
  complexity: { time: 'O(n) on average, O(n²) worst case', space: 'O(1)' },
  functionName: 'findKthLargest',
  code: `function findKthLargest(nums, k) {
    const target = nums.length - k;
    let lo = 0;
    let hi = nums.length - 1;
    while (true) {
        const pivot = nums[hi];
        let p = lo;
        for (let i = lo; i < hi; i++) {
            if (nums[i] <= pivot) {
                [nums[i], nums[p]] = [nums[p], nums[i]];
                p++;
            }
        }
        [nums[p], nums[hi]] = [nums[hi], nums[p]];
        if (p === target) {
            return nums[p];
        } else if (p < target) {
            lo = p + 1;
        } else {
            hi = p - 1;
        }
    }
}`,
  python: {
    functionName: 'find_kth_largest',
    code: `def find_kth_largest(nums: list[int], k: int) -> int:
    target = len(nums) - k
    lo = 0
    hi = len(nums) - 1
    while True:
        pivot = nums[hi]
        p = lo
        for i in range(lo, hi):
            if nums[i] <= pivot:
                nums[i], nums[p] = nums[p], nums[i]
                p += 1
        nums[p], nums[hi] = nums[hi], nums[p]
        if p == target:
            return nums[p]
        elif p < target:
            lo = p + 1
        else:
            hi = p - 1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20],
    watch: ['pivot', 'p', 'i', 'target'],
    iterationColumns: ['lo', 'hi', 'pivot', 'p'],
  },
  watch: ['pivot', 'p', 'i', 'target'],
  iterationColumns: ['lo', 'hi', 'pivot', 'p'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const values = v.nums as Value[];
    const a = { ...array('nums', values), ids: occurrenceIds(values) };
    const lo = v.lo as number | undefined;
    const hi = v.hi as number | undefined;
    if (lo !== undefined && hi !== undefined) {
      mark(a, [...range(0, lo, 'dim'), ...range(hi + 1, values.length, 'dim')]);
      pointer(a, 'lo', lo, 'green');
      pointer(a, 'hi', hi, 'orange');
    }
    const p = v.p as number | undefined;
    if (p !== undefined && lo !== undefined) mark(a, range(lo, p, 'match'));
    pointer(a, 'p', p, 'purple');
    pointer(a, 'i', v.i as number | undefined, 'blue');
    if (v.i !== undefined) lift(a, v.i as number);
    pointer(a, 'target', v.target as number | undefined, 'pink');
    let message: Visual['message'];
    if (ctx.line === 9 && ctx.kind === 'test') {
      message = ctx.cond
        ? { text: `${values[v.i as number]} ≤ pivot ${v.pivot}: move it to the front part`, tone: 'info' }
        : { text: `${values[v.i as number]} > pivot ${v.pivot}: leave it`, tone: 'info' };
    }
    if (ctx.line === 15 && ctx.kind === 'test') {
      mark(a, [[p!, ctx.cond ? 'match' : 'compare']]);
      message = ctx.cond
        ? { text: `The pivot landed on the target index ${p}`, tone: 'success' }
        : { text: `The pivot is at ${p}, the target is ${v.target}: keep the ${p! < (v.target as number) ? 'right' : 'left'} side`, tone: 'info' };
    }
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const kthLargestElementInAnArray = defineProblem({
  id: 'kth-largest-element-in-an-array',
  title: 'Kth Largest Element in an Array',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  url: 'https://neetcode.io/problems/kth-largest-element-in-an-array',
  description:
    'You are given an integer array nums and an integer k. Return the k-th largest element: the k-th one in sorted order from the largest, not the k-th distinct one.',
  solutions: [heapK, quickselect],
});
