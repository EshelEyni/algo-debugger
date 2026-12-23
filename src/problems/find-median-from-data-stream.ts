import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, visual } from './draw';
import { callsArray, outArray } from './design';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Find Median from Data Stream (NeetCode 150 · Heap / Priority Queue)
 * The problem is a class with addNum and findMedian.
 * The app steps one function, so each solution runs a list of calls, like the problem's examples (see LRU Cache).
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
  functionName: 'runMedianFinder',
  code: `function runMedianFinder(ops, args) {
    let nums = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'MedianFinder') {
            nums = [];
            out.push(null);
        } else if (op === 'addNum') {
            const num = args[i][0];
            let j = nums.length;
            while (j > 0 && nums[j - 1] > num) {
                j--;
            }
            nums.splice(j, 0, num);
            out.push(null);
        } else {
            const mid = Math.floor(nums.length / 2);
            out.push(nums.length % 2 === 1 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_median_finder',
    approach:
      'Keep every number in increasing order. addNum inserts the new number in its place. bisect_right finds that place with a binary search, in O(log n). ' +
      'findMedian reads the middle: one value for an odd count, the average of two for an even count. ' +
      'Inserting shifts the list, so add is still O(n). bisect.insort(nums, num) finds the place and inserts in one call.',
    code: `import bisect


def run_median_finder(ops: list[str], args: list[list[int]]) -> list[float | None]:
    nums = []
    out = []
    for i, op in enumerate(ops):
        if op == "MedianFinder":
            nums = []
            out.append(None)
        elif op == "addNum":
            num = args[i][0]
            j = bisect.bisect_right(nums, num)
            nums.insert(j, num)
            out.append(None)
        else:
            mid = len(nums) // 2
            if len(nums) % 2 == 1:
                out.append(nums[mid])
            else:
                out.append((nums[mid - 1] + nums[mid]) / 2)
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 15, 16, 17, 18, 19, 19, 19, 19, 22],
    watch: ['num', 'j', 'mid'],
    iterationColumns: ['op', 'nums', 'out'],
  },
  watch: ['num', 'j', 'mid'],
  iterationColumns: ['op', 'nums', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = (v.nums as number[] | undefined) ?? [];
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
    return visual(ctx, [callsArray(v), a, outArray(v)], message);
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
  functionName: 'runMedianFinder',
  code: `function runMedianFinder(ops, args) {
    const small = [];
    const large = [];
    const maxFirst = (a, b) => a > b;
    const minFirst = (a, b) => a < b;
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'MedianFinder') {
            out.push(null);
        } else if (op === 'addNum') {
            heapPush(small, args[i][0], maxFirst);
            heapPush(large, heapPop(small, maxFirst), minFirst);
            if (large.length > small.length) {
                heapPush(small, heapPop(large, minFirst), maxFirst);
            }
            out.push(null);
        } else if (small.length > large.length) {
            out.push(small[0]);
        } else {
            out.push((small[0] + large[0]) / 2);
        }
    }
    return out;
}${HEAP_CODE}`,
  python: {
    functionName: 'run_median_finder',
    approach:
      'small is a max-heap with the smaller half of the numbers; large is a min-heap with the bigger half. small may hold one extra. ' +
      'addNum pushes into small, then moves small\'s top to large (so every number in small stays ≤ every number in large), ' +
      'and moves large\'s top back if large got bigger. The median is small\'s top, or the average of both tops. ' +
      'heapq has only a min-heap, so small stores negative numbers. The sign changes each time a number goes in or out of small.',
    code: `import heapq


def run_median_finder(ops: list[str], args: list[list[int]]) -> list[float | None]:
    small = []  # max-heap: holds negative numbers
    large = []  # min-heap
    out = []
    for i, op in enumerate(ops):
        if op == "MedianFinder":
            out.append(None)
        elif op == "addNum":
            heapq.heappush(small, -args[i][0])
            heapq.heappush(large, -heapq.heappop(small))
            if len(large) > len(small):
                heapq.heappush(small, -heapq.heappop(large))
            out.append(None)
        elif len(small) > len(large):
            out.append(-small[0])
        else:
            out.append((-small[0] + large[0]) / 2)
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 24],
    convert: (v) => (v.small ? { ...v, small: (v.small as number[]).map((x) => -x) } : v),
    watch: ['-small[0] if small else None', 'large[0] if large else None', 'len(small)', 'len(large)'],
    iterationColumns: ['op', 'small', 'large', 'out'],
  },
  watch: ['small[0]', 'large[0]', 'small.length', 'large.length'],
  iterationColumns: ['op', 'small', 'large', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if (ctx.line === 13) message = { text: 'Move small\'s biggest to large, so the halves stay in order', tone: 'info' };
    if (ctx.line === 15) message = { text: 'large has more: move its smallest back to small', tone: 'info' };
    if (ctx.line === 19) message = { text: `Odd count: the median is small's top, ${(v.small as Value[])[0]}`, tone: 'success' };
    if (ctx.line === 21) message = { text: `Even count: the median is (${(v.small as Value[])[0]} + ${(v.large as Value[])[0]}) / 2`, tone: 'success' };
    return visual(
      ctx,
      [callsArray(v), ...drawHeap('small', v.small as Value[], 'small: max-heap of the smaller half'), ...drawHeap('large', v.large as Value[], 'large: min-heap of the bigger half'), outArray(v)],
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
    'the middle value for an odd count, or the average of the two middle values for an even count.',
  solutions: [sorted, twoHeaps],
});
