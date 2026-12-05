import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, mapArray, visual } from './draw';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Task Scheduler (NeetCode 150 · Heap / Priority Queue)
 * Each time unit runs one task or stays idle. Two runs of the same task need at least n units between them.
 *
 * Two solutions:
 * - Simulate with a max-heap: each unit, run the task with the most copies left; it then waits n units in a queue
 * - Count the idle slots:     the most frequent task sets a frame of (maxCount - 1) blocks of n + 1 units
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [['X', 'X', 'Y', 'Y'], 2], expected: 5 },
  { name: 'Example 2', args: [['A', 'A', 'A', 'B', 'C'], 3], expected: 9 },
  { name: 'No cooldown', args: [['A', 'A', 'B'], 0], expected: 3 },
];

const countMap = (v: Record<string, Value>) => (v.count instanceof Map ? mapArray('count-map', v.count, 'count (task below)') : undefined);

// ════════════════════════════ Solution 1: Simulate with a max-heap ════════════════════════════
const simulate: SolutionSource = {
  name: 'Simulate with a max-heap',
  approach:
    'Only the counts matter, not the task names. Put the counts in a max-heap. Each time unit, run the task with the most copies left ' +
    '(pop the top). If copies remain, it goes to a waiting queue as [left, readyAt], where readyAt = time + n. ' +
    'When the front of the queue is ready, it returns to the heap. If the heap is empty, the unit is idle.',
  complexity: { time: 'O(t · log 26), t = the time units', space: 'O(26)' },
  functionName: 'leastInterval',
  code: `function leastInterval(tasks, n) {
    const count = new Map();
    for (const t of tasks) {
        count.set(t, (count.get(t) ?? 0) + 1);
    }
    const heap = [];
    const before = (a, b) => a > b;
    for (const c of count.values()) {
        heapPush(heap, c, before);
    }
    const waiting = [];
    let time = 0;
    while (heap.length > 0 || waiting.length > 0) {
        time++;
        if (heap.length > 0) {
            const left = heapPop(heap, before) - 1;
            if (left > 0) {
                waiting.push([left, time + n]);
            }
        }
        if (waiting.length > 0 && waiting[0][1] === time) {
            heapPush(heap, waiting.shift()[0], before);
        }
    }
    return time;
}${HEAP_CODE}`,
  watch: ['time', 'left', 'waiting'],
  iterationColumns: ['time', 'heap', 'waiting'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const waiting = v.waiting as number[][] | undefined;
    const w = waiting ? { ...array('waiting-list', waiting.map((x) => x[0]), 'waiting (front →): copies left, ready at below'), indexLabels: waiting.map((x) => `t${x[1]}`) } : undefined;
    let message: Visual['message'];
    if (ctx.line === 15 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `Time ${v.time}: run the task with the most copies left`, tone: 'info' } : { text: `Time ${v.time}: nothing is ready, so idle`, tone: 'warning' };
    }
    if (ctx.line === 22) message = { text: `A task is ready again at time ${v.time}`, tone: 'success' };
    return visual(ctx, [countMap(v), ...drawHeap('heap', v.heap as Value[], 'max-heap of copies left'), w], message);
  },
};

// ════════════════════════════ Solution 2: Count the idle slots ════════════════════════════
const formula: SolutionSource = {
  name: 'Count the idle slots',
  approach:
    'Let the most frequent task run maxCount times. Between two runs it needs n other units, so it builds maxCount - 1 blocks ' +
    'of n + 1 units, plus a last part. Other tasks fill the gaps in the blocks. Every task that also runs maxCount times adds one unit ' +
    'to the last part. If there are so many tasks that no gap stays idle, the answer is just tasks.length.',
  complexity: { time: 'O(t), t = the number of tasks', space: 'O(26)' },
  functionName: 'leastInterval',
  code: `function leastInterval(tasks, n) {
    const count = new Map();
    for (const t of tasks) {
        count.set(t, (count.get(t) ?? 0) + 1);
    }
    let maxCount = 0;
    for (const c of count.values()) {
        maxCount = Math.max(maxCount, c);
    }
    let withMax = 0;
    for (const c of count.values()) {
        if (c === maxCount) {
            withMax++;
        }
    }
    return Math.max(tasks.length, (maxCount - 1) * (n + 1) + withMax);
}`,
  watch: ['maxCount', 'withMax', '(maxCount - 1) * (n + 1) + withMax'],
  iterationColumns: ['t', 'c', 'maxCount', 'withMax'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    let message: Visual['message'];
    if (ctx.line === 16) {
      const frame = ((v.maxCount as number) - 1) * ((v.n as number) + 1) + (v.withMax as number);
      message = { text: `Frame: (${v.maxCount} - 1) × (${v.n} + 1) + ${v.withMax} = ${frame}; tasks: ${(v.tasks as Value[]).length}`, tone: 'info' };
    }
    return visual(ctx, [array('tasks', v.tasks as Value[]), countMap(v)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const taskScheduler = defineProblem({
  id: 'task-scheduler',
  title: 'Task Scheduler',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  url: 'https://neetcode.io/problems/task-scheduling',
  description:
    'You are given an array of CPU tasks, each a letter, and a cooldown n. Each time unit, the CPU runs one task or stays idle. ' +
    'Two runs of the same task must be at least n units apart. Return the least number of time units needed to run all tasks.',
  solutions: [simulate, formula],
});
