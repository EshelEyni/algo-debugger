import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, visual } from './draw';
import { classCalls, classResults, field } from './design';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Kth Largest Element in a Stream (NeetCode 150 · Heap / Priority Queue)
 * Each solution is a class: KthLargest(k, nums), then add(val) returns the k-th largest value so far.
 * A test case is a list of calls, like the problem's examples (see Min Stack).
 * The app creates the object and makes the calls one by one. It steps through every line of every method.
 *
 * Two solutions:
 * - Sorted array:       keep every value in order; insert each new one in its place (O(n) per add)
 * - Min-heap of size k: keep only the k largest values; the smallest of them, on top, is the answer (O(log k) per add)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['KthLargest', 'add', 'add', 'add', 'add', 'add'],
      [[3, [1, 2, 3, 3]], [3], [5], [6], [7], [8]],
    ],
    expected: [null, 3, 3, 3, 5, 6],
  },
  {
    name: 'Fewer than k at first',
    args: [
      ['KthLargest', 'add', 'add', 'add'],
      [[2, [4]], [1], [6], [5]],
    ],
    expected: [null, 1, 4, 5],
  },
];

// ════════════════════════════ Solution 1: Sorted array ════════════════════════════
const sorted: SolutionSource = {
  name: 'Sorted array',
  approach:
    'Keep all values in increasing order. add(val) walks back from the end to find val\'s place and inserts it there. ' +
    'The k-th largest value is then nums[nums.length - k]. Inserting shifts the array, so each add costs O(n).',
  complexity: { time: 'O(n) per add', space: 'O(n)' },
  functionName: 'KthLargest',
  code: `class KthLargest {
    constructor(k, nums) {
        this.k = k;
        this.nums = [...nums].sort((a, b) => a - b);
    }

    add(val) {
        let j = this.nums.length;
        while (j > 0 && this.nums[j - 1] > val) {
            j--;
        }
        this.nums.splice(j, 0, val);
        return this.nums[this.nums.length - this.k];
    }
}`,
  python: {
    functionName: 'KthLargest',
    approach:
      'Keep all values in increasing order. add(val) inserts val in its place. bisect_right finds that place with a binary search, in O(log n). ' +
      'The k-th largest value is then nums[-k]. Inserting shifts the list, so each add still costs O(n). ' +
      'bisect.insort(nums, val) does both steps in one call.',
    code: `import bisect


class KthLargest:
    def __init__(self, k: int, nums: list[int]):
        self.k = k
        self.nums = sorted(nums)

    def add(self, val: int) -> int:
        j = bisect.bisect_right(self.nums, val)
        self.nums.insert(j, val)
        return self.nums[-self.k]`,
    lines: [0, 0, 0, 1, 2, 3, 4, 0, 7, 8, 12, 13],
    vars: { self: 'this' },
    watch: ['val', 'j', 'self.nums[-self.k] if len(self.nums) >= self.k else None'],
    iterationColumns: ['self.nums'],
  },
  watch: ['val', 'j', 'this.nums?.[this.nums.length - this.k]'],
  iterationColumns: ['this.nums'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = field<number[]>(ctx, 'nums');
    const k = field<number>(ctx, 'k');
    if (!nums || k === undefined) return visual(ctx, [classCalls(ctx), classResults(ctx)]);
    const a = array('nums', nums, 'nums (sorted)');
    if (nums.length >= k) {
      pointer(a, 'n - k', nums.length - k, 'green');
      mark(a, [[nums.length - k, 'match']]);
    }
    pointer(a, 'j', v.j as number | undefined, 'blue');
    let message: Visual['message'];
    if (ctx.kind === 'line' && ctx.line === 12) {
      lift(a, v.j as number);
      message = { text: `${v.val} goes in at index ${v.j}`, tone: 'info' };
    }
    if (ctx.kind === 'line' && ctx.line === 13) message = { text: `The ${k}-th largest is ${nums[nums.length - k]}`, tone: 'success' };
    return visual(ctx, [classCalls(ctx), a, classResults(ctx)], message);
  },
};

// ════════════════════════════ Solution 2: Min-heap of size k ════════════════════════════
const minHeap: SolutionSource = {
  name: 'Min-heap of size k',
  approach:
    'Keep only the k largest values, in a min-heap. Its top is the smallest of them, which is exactly the k-th largest. ' +
    'add(val) pushes val, and if the heap grows past k values, pops the top: the smallest one is not among the k largest any more.',
  complexity: { time: 'O(log k) per add', space: 'O(k)' },
  functionName: 'KthLargest',
  code: `// The smaller value goes first, so the heap is a min-heap.
const before = (a, b) => a < b;

class KthLargest {
    constructor(k, nums) {
        this.k = k;
        this.heap = [];
        for (const x of nums) {
            heapPush(this.heap, x, before);
            if (this.heap.length > k) {
                heapPop(this.heap, before);
            }
        }
    }

    add(val) {
        heapPush(this.heap, val, before);
        if (this.heap.length > this.k) {
            heapPop(this.heap, before);
        }
        return this.heap[0];
    }
}${HEAP_CODE}`,
  python: {
    functionName: 'KthLargest',
    approach:
      'Keep only the k largest values, in a min-heap. Its top is the smallest of them, which is exactly the k-th largest. ' +
      'add(val) pushes val, and if the heap grows past k values, pops the top: the smallest one is not among the k largest any more. ' +
      'heapq works on a plain list and is always a min-heap, so heap[0] is the top.',
    code: `import heapq


class KthLargest:
    def __init__(self, k: int, nums: list[int]):
        self.k = k
        self.heap = []
        for x in nums:
            heapq.heappush(self.heap, x)
            if len(self.heap) > k:
                heapq.heappop(self.heap)

    def add(self, val: int) -> int:
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0]`,
    lines: [0, 0, 0, 4, 5, 6, 7, 8, 9, 10, 11, 0, 16, 17, 18, 19, 21],
    vars: { self: 'this' },
    watch: ['self.heap[0] if self.heap else None', 'len(self.heap)', 'self.k'],
    iterationColumns: ['self.heap'],
  },
  watch: ['this.heap?.[0]', 'this.heap?.length', 'this.k'],
  iterationColumns: ['this.heap'],
  cases: CASES,
  visualize(ctx) {
    const heap = field<Value[]>(ctx, 'heap');
    let message: Visual['message'];
    if (heap && ctx.kind === 'line') {
      if (ctx.line === 11 || ctx.line === 19) message = { text: `${heap.length} values: drop the smallest, ${heap[0]}`, tone: 'warning' };
      if (ctx.line === 21) message = { text: `The top, ${heap[0]}, is the ${field<number>(ctx, 'k')}-th largest`, tone: 'success' };
    }
    return visual(ctx, [classCalls(ctx), ...drawHeap('heap', heap, 'min-heap of the k largest (top = the answer)'), classResults(ctx)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const kthLargestElementInAStream = defineProblem({
  id: 'kth-largest-element-in-a-stream',
  title: 'Kth Largest Element in a Stream',
  difficulty: 'Easy',
  category: 'Heap / Priority Queue',
  url: 'https://neetcode.io/problems/kth-largest-integer-in-a-stream',
  description:
    'Design a class that finds the k-th largest value in a stream of numbers. KthLargest(k, nums) starts with the numbers nums. ' +
    'add(val) adds val to the stream and returns the k-th largest value so far (counting duplicates). ' +
    'Each test case is a list of calls (ops) with their arguments (args). The result shows what each call returned, or null.',
  solutions: [sorted, minHeap],
});
