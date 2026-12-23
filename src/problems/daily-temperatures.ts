import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Daily Temperatures (NeetCode 150 · Stack)
 * For each day, how many days until a warmer one? Two solutions:
 * - Brute force:     from each day, look ahead until a warmer day (O(n²))
 * - Monotonic stack: keep days still waiting for a warmer day; their temperatures never rise from bottom to top (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[30, 38, 30, 36, 35, 40, 28]], expected: [1, 4, 1, 2, 1, 0, 0] },
  { name: 'Example 2', args: [[22, 21, 20]], expected: [0, 0, 0] },
];

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'For each day i, walk forward from i + 1 until a warmer day j. The answer for i is j - i. ' +
    'If no day is warmer, it stays 0. On a cooling trend, each day scans to the end, so this is O(n²).',
  complexity: { time: 'O(n²)', space: 'O(1) extra' },
  functionName: 'dailyTemperatures',
  code: `function dailyTemperatures(temperatures) {
    const res = new Array(temperatures.length).fill(0);
    for (let i = 0; i < temperatures.length; i++) {
        for (let j = i + 1; j < temperatures.length; j++) {
            if (temperatures[j] > temperatures[i]) {
                res[i] = j - i;
                break;
            }
        }
    }
    return res;
}`,
  python: {
    functionName: 'daily_temperatures',
    code: `def daily_temperatures(temperatures: list[int]) -> list[int]:
    res = [0] * len(temperatures)
    for i in range(len(temperatures)):
        for j in range(i + 1, len(temperatures)):
            if temperatures[j] > temperatures[i]:
                res[i] = j - i
                break
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 11],
    watch: ['temperatures[i]', 'temperatures[j]', 'res'],
    iterationColumns: ['i', 'temperatures[i]', 'res[i]'],
  },
  watch: ['temperatures[i]', 'temperatures[j]', 'res'],
  iterationColumns: ['i', 'temperatures[i]', 'res[i]'],
  cases: CASES,
  visualize(ctx) {
    const temps = ctx.vars.temperatures as number[];
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const a = array('temperatures', temps);
    pointer(a, 'i', i, 'blue');
    let message: Visual['message'];
    if (i !== undefined && i < temps.length) {
      mark(a, [...range(0, i, 'done'), [i, 'active']]);
      if (ctx.loop?.line === 4 && j !== undefined && j < temps.length) {
        pointer(a, 'j', j, 'orange');
        const warmer = temps[j] > temps[i];
        if (ctx.line === 5) mark(a, [[j, warmer ? 'match' : 'mismatch']]);
        lift(a, i, j);
        if (ctx.line === 6) message = { text: `${temps[j]} > ${temps[i]}: wait ${j - i} day${j - i === 1 ? '' : 's'}`, tone: 'success' };
      }
    }
    const res = ctx.vars.res as number[] | undefined;
    const r = res ? pointer(array('res', res), 'i', i !== undefined && i < temps.length ? i : undefined, 'blue') : undefined;
    return visual(ctx, [a, r], message);
  },
};

// ════════════════════════════ Solution 2: Monotonic stack ════════════════════════════
const monotonicStack: SolutionSource = {
  name: 'Monotonic stack',
  approach:
    'The stack holds the indexes of days that have not found a warmer day yet. Their temperatures never rise from bottom to top. ' +
    'When day i is warmer than the day on top, that day has its answer: i - j. Pop it and check the next one. ' +
    'Then push i, which now waits too. Each day is pushed once and popped at most once, so it is O(n).',
  complexity: { time: 'O(n)', space: 'O(n) for the stack' },
  functionName: 'dailyTemperatures',
  code: `function dailyTemperatures(temperatures) {
    const res = new Array(temperatures.length).fill(0);
    const stack = [];
    for (let i = 0; i < temperatures.length; i++) {
        while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
            const j = stack.pop();
            res[j] = i - j;
        }
        stack.push(i);
    }
    return res;
}`,
  python: {
    functionName: 'daily_temperatures',
    code: `def daily_temperatures(temperatures: list[int]) -> list[int]:
    res = [0] * len(temperatures)
    stack = []
    for i, temp in enumerate(temperatures):
        while stack and temp > temperatures[stack[-1]]:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 11],
    watch: ['temp', 'stack', 'temperatures[stack[-1]] if stack else None'],
    iterationColumns: ['i', 'temp', 'stack'],
  },
  watch: ['temperatures[i]', 'stack', 'temperatures[stack[stack.length - 1]]'],
  iterationColumns: ['i', 'temperatures[i]', 'stack'],
  cases: CASES,
  visualize(ctx) {
    const temps = ctx.vars.temperatures as number[];
    const i = ctx.vars.i as number | undefined;
    const stack = ctx.vars.stack as number[] | undefined;
    const a = array('temperatures', temps);
    pointer(a, 'i', i, 'blue');
    let message: Visual['message'];
    if (i !== undefined && i < temps.length) {
      mark(a, [[i, 'active']]);
      lift(a, i);
      // Days on the stack are still waiting.
      if (stack) mark(a, stack.map((k): [number, 'compare'] => [k, 'compare']));
    }
    // The stack, drawn as the temperatures it points to, with the day index under each cell.
    let st;
    if (stack) {
      st = { ...array('stack-temps', stack.map((k) => temps[k]), 'stack (top →), day below'), ids: stack.map(String), indexLabels: stack.map((k) => `day ${k}`) };
      if (ctx.line === 5 && ctx.kind === 'loop' && ctx.cond && i !== undefined) {
        mark(st, [[stack.length - 1, 'match']]);
        message = { text: `${temps[i]} > ${temps[stack[stack.length - 1]]}: day ${stack[stack.length - 1]} found a warmer day`, tone: 'success' };
      }
    }
    return visual(ctx, [a, st, ctx.vars.res ? array('res', ctx.vars.res as number[]) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const dailyTemperatures = defineProblem({
  id: 'daily-temperatures',
  title: 'Daily Temperatures',
  difficulty: 'Medium',
  category: 'Stack',
  url: 'https://neetcode.io/problems/daily-temperatures',
  description:
    'You are given an array of integers temperatures where temperatures[i] is the temperature on the ith day. ' +
    'Return an array result where result[i] is the number of days after the ith day before a warmer temperature appears. ' +
    'If there is no future day with a warmer temperature, set result[i] to 0.',
  solutions: [bruteForce, monotonicStack],
});
