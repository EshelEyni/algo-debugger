import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, visual } from './draw';
import { classCalls, classResults, field } from './design';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Find Median from Data Stream (NeetCode 150 · Heap / Priority Queue)
 * Each solution is a class with addNum and findMedian. A test case is a list of calls, like the problem's examples (see Min Stack).
 * The app creates the object and makes the calls one by one. It steps through every line of every method.
 *
 * Two solutions:
 * - Sorted array: insert each number in its place; the median is in the middle (O(n) per add)
 * - Two heaps:    a max-heap holds the smaller half, a min-heap the bigger half; the median is on their tops (O(log n) per add)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['MedianFinder', 'addNum', 'findMedian', 'addNum', 'findMedian', 'addNum', 'findMedian'],
      [[], [1], [], [3], [], [2], []],
    ],
    expected: [null, null, 1, null, 2, null, 2],
  },
  {
    name: 'Unsorted stream',
    args: [
      ['MedianFinder', 'addNum', 'addNum', 'addNum', 'addNum', 'findMedian', 'addNum', 'findMedian'],
      [[], [5], [15], [1], [3], [], [8], []],
    ],
    expected: [null, null, null, null, null, 4, null, 5],
  },
];

// ════════════════════════════ Solution 1: Sorted array ════════════════════════════
const sorted: SolutionSource = {
  name: 'Sorted array',
  approach:
    'Keep every number in increasing order. addNum walks back from the end to find the new number\'s place, and inserts it. ' +
    'findMedian reads the middle: one value for an odd count, the average of two for an even count. Inserting shifts the array, so add is O(n).',
  complexity: { time: 'O(n) per add, O(1) per median', space: 'O(n)' },
  functionName: 'MedianFinder',
  code: `class MedianFinder {
    constructor() {
        this.nums = [];
    }

    addNum(num) {
        let j = this.nums.length;
        while (j > 0 && this.nums[j - 1] > num) {
            j--;
        }
        this.nums.splice(j, 0, num);
    }

    findMedian() {
        const mid = Math.floor(this.nums.length / 2);
        if (this.nums.length % 2 === 1) {
            return this.nums[mid];
        }
        return (this.nums[mid - 1] + this.nums[mid]) / 2;
    }
}`,
  python: {
    functionName: 'MedianFinder',
    approach:
      'Keep every number in increasing order. addNum inserts the new number in its place. bisect_right finds that place with a binary search, in O(log n). ' +
      'findMedian reads the middle: one value for an odd count, the average of two for an even count. ' +
      'Inserting shifts the list, so add is still O(n). bisect.insort(nums, num) finds the place and inserts in one call.',
    code: `import bisect


class MedianFinder:
    def __init__(self):
        self.nums = []

    def addNum(self, num: int) -> None:
        j = bisect.bisect_right(self.nums, num)
        self.nums.insert(j, num)

    def findMedian(self) -> float:
        mid = len(self.nums) // 2
        if len(self.nums) % 2 == 1:
            return self.nums[mid]
        return (self.nums[mid - 1] + self.nums[mid]) / 2`,
    lines: [0, 0, 0, 1, 2, 3, 0, 6, 7, 11, 0, 14, 15, 16, 17, 19],
    vars: { self: 'this' },
    watch: ['num', 'j', 'mid'],
    iterationColumns: ['self.nums'],
  },
  watch: ['num', 'j', 'mid'],
  iterationColumns: ['this.nums'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = field<number[]>(ctx, 'nums');
    if (!nums) return visual(ctx, [classCalls(ctx), classResults(ctx)]);
    const a = array('nums', nums, 'nums (sorted)');
    pointer(a, 'j', v.j as number | undefined, 'blue');
    let message: Visual['message'];
    if (v.mid !== undefined) {
      const mid = v.mid as number;
      const cells: number[] = nums.length % 2 === 1 ? [mid] : [mid - 1, mid];
      mark(a, cells.map((k) => [k, 'match'] as [number, 'match']));
      lift(a, ...cells);
      pointer(a, 'mid', mid, 'green');
      message = { text: nums.length % 2 === 1 ? `Odd count: the median is ${nums[mid]}` : `Even count: the median is (${nums[mid - 1]} + ${nums[mid]}) / 2`, tone: 'success' };
    }
    return visual(ctx, [classCalls(ctx), a, classResults(ctx)], message);
  },
};

// ════════════════════════════ Solution 2: Two heaps ════════════════════════════
const twoHeaps: SolutionSource = {
  name: 'Two heaps',
  approach:
    'small is a max-heap with the smaller half of the numbers; large is a min-heap with the bigger half. small may hold one extra. ' +
    'addNum pushes into small, then moves small\'s top to large (so every number in small stays ≤ every number in large), ' +
    'and moves large\'s top back if large got bigger. The median is small\'s top, or the average of both tops.',
  complexity: { time: 'O(log n) per add, O(1) per median', space: 'O(n)' },
  functionName: 'MedianFinder',
  code: `// small is a max-heap, and large is a min-heap.
const maxFirst = (a, b) => a > b;
const minFirst = (a, b) => a < b;

class MedianFinder {
    constructor() {
        this.small = [];
        this.large = [];
    }

    addNum(num) {
        heapPush(this.small, num, maxFirst);
        heapPush(this.large, heapPop(this.small, maxFirst), minFirst);
        if (this.large.length > this.small.length) {
            heapPush(this.small, heapPop(this.large, minFirst), maxFirst);
        }
    }

    findMedian() {
        if (this.small.length > this.large.length) {
            return this.small[0];
        }
        return (this.small[0] + this.large[0]) / 2;
    }
}${HEAP_CODE}`,
  python: {
    functionName: 'MedianFinder',
    approach:
      'small is a max-heap with the smaller half of the numbers; large is a min-heap with the bigger half. small may hold one extra. ' +
      'addNum pushes into small, then moves small\'s top to large (so every number in small stays ≤ every number in large), ' +
      'and moves large\'s top back if large got bigger. The median is small\'s top, or the average of both tops. ' +
      'heapq has only a min-heap, so small stores negative numbers. The sign changes each time a number goes in or out of small.',
    code: `import heapq


class MedianFinder:
    def __init__(self):
        self.small = []  # max-heap: holds negative numbers
        self.large = []  # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.small, -num)
        heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self) -> float:
        if len(self.small) > len(self.large):
            return -self.small[0]
        return (-self.small[0] + self.large[0]) / 2`,
    lines: [0, 0, 0, 5, 6, 7, 8, 0, 11, 12, 13, 14, 15, 0, 19, 20, 21, 23],
    vars: { self: 'this' },
    // Python's small holds negative numbers. The drawing shows the real ones.
    convert: (v) => {
      const self = v.this as Record<string, Value> | undefined;
      if (!self || !('small' in self)) return v;
      return { ...v, this: { ...self, small: (self.small as number[]).map((x) => -x) } };
    },
    watch: ['-self.small[0] if self.small else None', 'self.large[0] if self.large else None', 'len(self.small)', 'len(self.large)'],
    iterationColumns: ['self.small', 'self.large'],
  },
  watch: ['this.small?.[0]', 'this.large?.[0]', 'this.small?.length', 'this.large?.length'],
  iterationColumns: ['this.small', 'this.large'],
  cases: CASES,
  visualize(ctx) {
    const small = field<Value[]>(ctx, 'small');
    const large = field<Value[]>(ctx, 'large');
    let message: Visual['message'];
    if (small && large && ctx.kind === 'line') {
      if (ctx.line === 13) message = { text: 'Move small\'s biggest to large, so the halves stay in order', tone: 'info' };
      if (ctx.line === 15) message = { text: 'large has more: move its smallest back to small', tone: 'info' };
      if (ctx.line === 21) message = { text: `Odd count: the median is small's top, ${small[0]}`, tone: 'success' };
      if (ctx.line === 23) message = { text: `Even count: the median is (${small[0]} + ${large[0]}) / 2`, tone: 'success' };
    }
    return visual(
      ctx,
      [classCalls(ctx), ...drawHeap('small', small, 'small: max-heap of the smaller half'), ...drawHeap('large', large, 'large: min-heap of the bigger half'), classResults(ctx)],
      message,
    );
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const findMedianFromDataStream = defineProblem({
  id: 'find-median-from-data-stream',
  title: 'Find Median from Data Stream',
  difficulty: 'Hard',
  category: 'Heap / Priority Queue',
  url: 'https://neetcode.io/problems/find-median-in-a-data-stream',
  description:
    'Design a class for a stream of numbers. addNum(num) adds a number. findMedian() returns the median of all numbers so far: ' +
    'the middle value for an odd count, or the average of the two middle values for an even count. ' +
    'Each test case is a list of calls (ops) with their arguments (args). The result shows what each call returned, or null.',
  solutions: [sorted, twoHeaps],
});
