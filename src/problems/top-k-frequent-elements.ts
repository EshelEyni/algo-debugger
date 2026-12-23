import type { ArrayVisual, CellState, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';

/*
 * Top K Frequent Elements (NeetCode 150 · Arrays & Hashing)
 * Two solutions. Both first count each number in a Map. Then:
 * - Sorting:     sort the (number, count) pairs by count, and take the first k
 * - Bucket sort: put each number in a bucket by its count, and walk the buckets from the top
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 *
 * Any order is a correct answer. Both solutions return the most frequent number first,
 * so `expected` lists the numbers in that order.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 2, 3, 3, 3], 2], expected: [3, 2] },
  { name: 'Example 2', args: [[7, 7], 1], expected: [7] },
  { name: 'Negatives', args: [[4, 1, -1, 2, -1, 2, 3], 2], expected: [-1, 2] },
];

const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));
const upTo = (n: number, state: CellState): [number, CellState][] => Array.from({ length: Math.max(n, 0) }, (_, k) => [k, state]);

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${JSON.stringify(ctx.returned)}`, tone: 'success' };
}

/** nums, with a pointer on num while the counting loop (line 3) runs. */
function numsVisual(ctx: StepContext): ArrayVisual {
  const nums = ctx.vars.nums as number[];
  const arr: ArrayVisual = { id: 'nums', label: 'nums', values: nums };
  const counting = ctx.loop?.line === 3;
  if (counting) {
    const index = ctx.loop!.index;
    arr.pointers = [{ name: 'num', index, color: 'blue' }];
    const list = upTo(Math.min(index, nums.length), 'done');
    if (index < nums.length) list.push([index, 'active']);
    arr.cells = cells(list);
    if (index < nums.length) arr.lifted = [index];
  } else if (ctx.vars.count && (ctx.vars.count as Map<Value, Value>).size > 0) {
    arr.cells = cells(upTo(nums.length, 'done'));
  }
  return arr;
}

/** The count Map, drawn as its counts with the numbers under the cells. */
function countVisual(ctx: StepContext): ArrayVisual | undefined {
  const count = ctx.vars.count as Map<Value, Value> | undefined;
  if (!count) return undefined;
  const keys = [...count.keys()];
  const arr: ArrayVisual = {
    id: 'count',
    label: 'count (number → count)',
    values: [...count.values()],
    ids: keys.map(String),
    indexLabels: keys.map(String),
  };
  const num = ctx.vars.num;
  if (ctx.loop?.line === 3 && ctx.line === 4 && num !== undefined) {
    const k = keys.indexOf(num);
    if (k >= 0) {
      arr.cells = cells([[k, 'compare']]);
      arr.lifted = [k];
    }
  }
  return arr;
}

function resVisual(ctx: StepContext, k: number): ArrayVisual | undefined {
  const res = ctx.vars.res as number[] | undefined;
  if (!res) return undefined;
  const arr: ArrayVisual = { id: 'res', label: `res (need k = ${k})`, values: res };
  arr.cells = cells(upTo(res.length, 'match'));
  return arr;
}

// ════════════════════════════ Solution 1: Sorting ════════════════════════════
const sorting: SolutionSource = {
  name: 'Sorting',
  approach:
    'Count each number in a Map. Turn the Map into a list of [number, count] pairs and sort it by count, largest first. ' +
    'The first k pairs hold the answer. Sorting the pairs costs O(n log n).',
  complexity: { time: 'O(n log n)', space: 'O(n)' },
  functionName: 'topKFrequent',
  code: `function topKFrequent(nums, k) {
    const count = new Map();
    for (const num of nums) {
        count.set(num, (count.get(num) || 0) + 1);
    }
    const entries = [...count.entries()];
    entries.sort((a, b) => b[1] - a[1]);
    const res = [];
    for (let i = 0; i < k; i++) {
        res.push(entries[i][0]);
    }
    return res;
}`,
  python: {
    functionName: 'top_k_frequent',
    approach:
      'Count each number in a dict. Turn the dict into a list of (number, count) pairs and sort it by count, largest first. ' +
      'The first k pairs hold the answer. Sorting the pairs costs O(n log n). ' +
      'collections.Counter(nums).most_common(k) does the same job in one line.',
    code: `def top_k_frequent(nums: list[int], k: int) -> list[int]:
    count = {}
    for num in nums:
        count[num] = count.get(num, 0) + 1
    entries = list(count.items())
    entries.sort(key=lambda entry: entry[1], reverse=True)
    res = []
    for i in range(k):
        res.append(entries[i][0])
    return res`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 10, 12],
    watch: ['num', 'count.get(num)', 'entries[i]', 'res'],
    iterationColumns: ['num', 'count.get(num)'],
  },
  watch: ['num', 'count.get(num)', 'entries[i]', 'res'],
  iterationColumns: ['num', 'count.get(num)'],
  cases: CASES,
  visualize(ctx) {
    const k = ctx.vars.k as number;
    const arrays: ArrayVisual[] = [numsVisual(ctx)];
    const count = countVisual(ctx);
    if (count) arrays.push(count);
    let message: Visual['message'];
    const entries = ctx.vars.entries as [number, number][] | undefined;
    if (entries) {
      // The pairs, drawn as counts with the numbers under them. A pair keeps its id when the sort moves it.
      const arr: ArrayVisual = {
        id: 'entries-by-count',
        label: 'entries (sorted by count)',
        values: entries.map((e) => e[1]),
        ids: entries.map((e) => String(e[0])),
        indexLabels: entries.map((e) => String(e[0])),
      };
      const i = ctx.vars.i as number | undefined;
      if (i !== undefined) {
        arr.pointers = [{ name: 'i', index: i, color: 'orange' }];
        const list = upTo(Math.min(i, k), 'match');
        if (i < k) list.push([i, 'compare']);
        arr.cells = cells(list);
        if (i < k) arr.lifted = [i];
      }
      arrays.push(arr);
      if (ctx.line === 7) message = { text: 'Sorting by count…', tone: 'info' };
    }
    const res = resVisual(ctx, k);
    if (res) arrays.push(res);
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════ Solution 2: Bucket sort ════════════════════════════
const bucketSort: SolutionSource = {
  name: 'Bucket sort',
  approach:
    'Count each number in a Map. A count is at most n, so make n + 1 buckets: freq[c] lists the numbers that appear c times. ' +
    'Then walk the buckets from the largest count down, and collect numbers until there are k. No sorting is needed.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'topKFrequent',
  code: `function topKFrequent(nums, k) {
    const count = new Map();
    for (const num of nums) {
        count.set(num, (count.get(num) || 0) + 1);
    }
    const freq = Array.from({ length: nums.length + 1 }, () => []);
    for (const [num, cnt] of count) {
        freq[cnt].push(num);
    }
    const res = [];
    for (let i = freq.length - 1; i > 0; i--) {
        for (const num of freq[i]) {
            res.push(num);
            if (res.length === k) {
                return res;
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'top_k_frequent',
    approach:
      'Count each number in a dict. A count is at most n, so make n + 1 buckets: freq[c] lists the numbers that appear c times. ' +
      'Then walk the buckets from the largest count down, and collect numbers until there are k. No sorting is needed. ' +
      'Build the buckets with a list comprehension. [[]] * (n + 1) would repeat one shared list.',
    code: `def top_k_frequent(nums: list[int], k: int) -> list[int]:
    count = {}
    for num in nums:
        count[num] = count.get(num, 0) + 1
    freq = [[] for _ in range(len(nums) + 1)]
    for num, cnt in count.items():
        freq[cnt].append(num)
    res = []
    for i in range(len(freq) - 1, 0, -1):
        for num in freq[i]:
            res.append(num)
            if len(res) == k:
                return res
    return res`,
    lines: [1, 2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 14, 15, 19],
    watch: ['num', 'cnt', 'freq[i]', 'len(res) == k'],
    iterationColumns: ['num', 'count.get(num)'],
  },
  watch: ['num', 'cnt', 'freq[i]', 'res.length === k'],
  iterationColumns: ['num', 'count.get(num)'],
  cases: CASES,
  visualize(ctx) {
    const k = ctx.vars.k as number;
    const arrays: ArrayVisual[] = [numsVisual(ctx)];
    const count = countVisual(ctx);
    let message: Visual['message'];
    if (count) {
      if (ctx.loop?.line === 7) {
        const index = ctx.loop.index;
        count.pointers = [{ name: 'num', index, color: 'purple' }];
        const list = upTo(Math.min(index, count.values.length), 'done');
        if (index < count.values.length) list.push([index, 'active']);
        count.cells = cells(list);
      }
      arrays.push(count);
    }
    const freq = ctx.vars.freq as number[][] | undefined;
    if (freq) {
      // One cell per bucket. The index under a cell is the count.
      const arr: ArrayVisual = { id: 'freq', label: 'freq (index = count)', values: freq };
      const list: [number, CellState][] = freq.flatMap((b, c): [number, CellState][] => (b.length === 0 ? [[c, 'dim']] : []));
      const cnt = ctx.vars.cnt as number | undefined;
      const i = ctx.vars.i as number | undefined;
      if (ctx.loop?.line === 7 && ctx.line === 8 && cnt !== undefined) {
        list.push([cnt, 'compare']);
        arr.lifted = [cnt];
      }
      if (i !== undefined) {
        arr.pointers = [{ name: 'i', index: i, color: 'orange' }];
        if (i > 0 && freq[i].length > 0) {
          list.push([i, 'compare']);
          arr.lifted = [i];
        }
      }
      arr.cells = cells(list);
      arrays.push(arr);
    }
    const res = resVisual(ctx, k);
    if (res) arrays.push(res);
    if (ctx.kind === 'test' && ctx.cond) message = { text: `Got k = ${k} numbers`, tone: 'success' };
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const topKFrequentElements = defineProblem({
  id: 'top-k-frequent-elements',
  title: 'Top K Frequent Elements',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/top-k-elements-in-list',
  description:
    'Given an integer array nums and an integer k, return the k most frequent elements within the array. ' +
    'The test cases are generated such that the answer is always unique. You may return the output in any order.',
  solutions: [sorting, bucketSort],
});
