import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, visual } from './draw';
import { callsArray, outArray } from './design';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Kth Largest Element in a Stream (NeetCode 150 · Heap / Priority Queue)
 * The problem is a class: KthLargest(k, nums), then add(val) returns the k-th largest value so far.
 * The app steps one function, so each solution runs a list of calls, like the problem's examples (see LRU Cache).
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
  functionName: 'runKthLargest',
  code: `function runKthLargest(ops, args) {
    let k = 0;
    let nums = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        if (ops[i] === 'KthLargest') {
            k = args[i][0];
            nums = [...args[i][1]].sort((a, b) => a - b);
            out.push(null);
        } else {
            const val = args[i][0];
            let j = nums.length;
            while (j > 0 && nums[j - 1] > val) {
                j--;
            }
            nums.splice(j, 0, val);
            out.push(nums[nums.length - k]);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_kth_largest',
    approach:
      'Keep all values in increasing order. add(val) inserts val in its place. bisect_right finds that place with a binary search, in O(log n). ' +
      'The k-th largest value is then nums[-k]. Inserting shifts the list, so each add still costs O(n). ' +
      'bisect.insort(nums, val) does both steps in one call.',
    code: `import bisect


def run_kth_largest(ops: list[str], args: list[list]) -> list[int | None]:
    k = 0
    nums = []
    out = []
    for i, op in enumerate(ops):
        if op == "KthLargest":
            k = args[i][0]
            nums = sorted(args[i][1])
            out.append(None)
        else:
            val = args[i][0]
            j = bisect.bisect_right(nums, val)
            nums.insert(j, val)
            out.append(nums[-k])
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 17, 20],
    watch: ['val', 'j', 'nums[-k] if len(nums) >= k > 0 else None'],
    iterationColumns: ['op', 'nums', 'out'],
  },
  watch: ['val', 'j', 'nums[nums.length - k]'],
  iterationColumns: ['ops[i]', 'nums', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const nums = (v.nums as number[] | undefined) ?? [];
    const a = array('nums', nums, 'nums (sorted)');
    const k = v.k as number;
    if (k > 0 && nums.length >= k) {
      pointer(a, 'n - k', nums.length - k, 'green');
      mark(a, [[nums.length - k, 'match']]);
    }
    pointer(a, 'j', v.j as number | undefined, 'blue');
    let message: Visual['message'];
    if (ctx.line === 16) {
      lift(a, v.j as number);
      message = { text: `${v.val} goes in at index ${v.j}`, tone: 'info' };
    }
    if (ctx.line === 17) message = { text: `The ${k}-th largest is ${nums[nums.length - k]}`, tone: 'success' };
    return visual(ctx, [callsArray(v), a, outArray(v)], message);
  },
};

// ════════════════════════════ Solution 2: Min-heap of size k ════════════════════════════
const minHeap: SolutionSource = {
  name: 'Min-heap of size k',
  approach:
    'Keep only the k largest values, in a min-heap. Its top is the smallest of them, which is exactly the k-th largest. ' +
    'add(val) pushes val, and if the heap grows past k values, pops the top: the smallest one is not among the k largest any more.',
  complexity: { time: 'O(log k) per add', space: 'O(k)' },
  functionName: 'runKthLargest',
  code: `function runKthLargest(ops, args) {
    let k = 0;
    const heap = [];
    const out = [];
    const before = (a, b) => a < b;
    for (let i = 0; i < ops.length; i++) {
        if (ops[i] === 'KthLargest') {
            k = args[i][0];
            for (const x of args[i][1]) {
                heapPush(heap, x, before);
                if (heap.length > k) {
                    heapPop(heap, before);
                }
            }
            out.push(null);
        } else {
            heapPush(heap, args[i][0], before);
            if (heap.length > k) {
                heapPop(heap, before);
            }
            out.push(heap[0]);
        }
    }
    return out;
}${HEAP_CODE}`,
  python: {
    functionName: 'run_kth_largest',
    approach:
      'Keep only the k largest values, in a min-heap. Its top is the smallest of them, which is exactly the k-th largest. ' +
      'add(val) pushes val, and if the heap grows past k values, pops the top: the smallest one is not among the k largest any more. ' +
      'heapq works on a plain list and is always a min-heap, so heap[0] is the top.',
    code: `import heapq


def run_kth_largest(ops: list[str], args: list[list]) -> list[int | None]:
    k = 0
    heap = []
    out = []
    for i in range(len(ops)):
        if ops[i] == "KthLargest":
            k = args[i][0]
            for x in args[i][1]:
                heapq.heappush(heap, x)
                if len(heap) > k:
                    heapq.heappop(heap)
            out.append(None)
        else:
            heapq.heappush(heap, args[i][0])
            if len(heap) > k:
                heapq.heappop(heap)
            out.append(heap[0])
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 21, 24],
    watch: ['heap[0] if heap else None', 'len(heap)', 'k'],
    iterationColumns: ['ops[i]', 'heap', 'out'],
  },
  watch: ['heap[0]', 'heap.length', 'k'],
  iterationColumns: ['ops[i]', 'heap', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if ((ctx.line === 12 || ctx.line === 19) && ctx.kind === 'line') message = { text: `${(v.heap as Value[]).length} values: drop the smallest, ${(v.heap as Value[])[0]}`, tone: 'warning' };
    if (ctx.line === 21) message = { text: `The top, ${(v.heap as Value[])[0]}, is the ${v.k}-th largest`, tone: 'success' };
    return visual(ctx, [callsArray(v), ...drawHeap('heap', v.heap as Value[], 'min-heap of the k largest (top = the answer)'), outArray(v)], message);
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
    'add(val) adds val to the stream and returns the k-th largest value so far (counting duplicates).',
  solutions: [sorted, minHeap],
});
