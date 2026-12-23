import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Car Fleet (NeetCode 150 · Stack)
 * Sort the cars from closest to the target to farthest. A car's time to reach the target is (target - position) / speed.
 * A car behind that would arrive at the same time or sooner catches up, and joins the fleet ahead of it. Two solutions:
 * - Stack:          push each car's time; pop it again if it is not slower than the fleet ahead (O(n log n))
 * - Count fleets:   only the slowest time ahead matters, so keep one number instead of a stack (O(n log n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [10, [1, 4], [3, 2]], expected: 1 },
  { name: 'Example 2', args: [10, [4, 1, 0, 7], [2, 2, 1, 1]], expected: 3 },
];

const round = (x: number) => Math.round(x * 100) / 100;

/** The cars after sorting, drawn as positions with their speeds under them. */
function carsArray(ctx: { vars: Record<string, unknown>; loop?: { line: number; index: number } }, loopLine: number) {
  const cars = ctx.vars.cars as [number, number][] | undefined;
  if (!cars) return undefined;
  const a = { ...array('cars-positions', cars.map((c) => c[0]), 'cars (position, speed below)'), ids: cars.map((c) => String(c[0])), indexLabels: cars.map((c) => `v=${c[1]}`) };
  if (ctx.loop?.line === loopLine) {
    const k = ctx.loop.index;
    pointer(a, 'car', k, 'blue');
    mark(a, range(0, Math.min(k, cars.length), 'done'));
    if (k < cars.length) {
      mark(a, [[k, 'active']]);
      lift(a, k);
    }
  }
  return a;
}

// ════════════════════════════ Solution 1: Stack ════════════════════════════
const stackSolution: SolutionSource = {
  name: 'Stack',
  approach:
    'Pair each position with its speed, and sort by position, closest to the target first. ' +
    'Walk the cars in that order and push each arrival time. If the new time is not more than the time below it, ' +
    'this car catches up with the fleet ahead before the target, so it joins it: pop it. ' +
    'At the end, each time left on the stack is one fleet.',
  complexity: { time: 'O(n log n) for the sort', space: 'O(n)' },
  functionName: 'carFleet',
  code: `function carFleet(target, position, speed) {
    const cars = position.map((p, i) => [p, speed[i]]);
    cars.sort((a, b) => b[0] - a[0]);
    const stack = [];
    for (const [p, s] of cars) {
        const time = (target - p) / s;
        stack.push(time);
        if (stack.length >= 2 && stack[stack.length - 1] <= stack[stack.length - 2]) {
            stack.pop();
        }
    }
    return stack.length;
}`,
  python: {
    functionName: 'car_fleet',
    approach:
      'Pair each position with its speed with zip, and sort by position, closest to the target first. ' +
      'Tuples sort by their first value, so sort(reverse=True) needs no key. ' +
      'Walk the cars in that order and push each arrival time. If the new time is not more than the time below it, ' +
      'this car catches up with the fleet ahead before the target, so it joins it: pop it. ' +
      'At the end, each time left on the stack is one fleet.',
    code: `def car_fleet(target: int, position: list[int], speed: list[int]) -> int:
    cars = list(zip(position, speed))
    cars.sort(reverse=True)
    stack = []
    for p, s in cars:
        time = (target - p) / s
        stack.append(time)
        if len(stack) >= 2 and stack[-1] <= stack[-2]:
            stack.pop()
    return len(stack)`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12],
    watch: ['p', 's', 'time', 'stack'],
    iterationColumns: ['p', 's', 'time', 'len(stack)'],
  },
  watch: ['p', 's', 'time', 'stack'],
  iterationColumns: ['p', 's', 'time', 'stack.length'],
  cases: CASES,
  visualize(ctx) {
    const stack = ctx.vars.stack as number[] | undefined;
    const st = stack ? array('stack-times', stack.map(round), 'stack of arrival times (top →)') : undefined;
    let message: Visual['message'];
    if (ctx.line === 3) message = { text: 'Sort by position, closest to the target first', tone: 'info' };
    if (ctx.line === 6) message = { text: `time = (${ctx.vars.target} - ${ctx.vars.p}) / ${ctx.vars.s}`, tone: 'info' };
    if (st && stack && ctx.line === 8 && ctx.kind === 'test' && stack.length >= 2) {
      const n = stack.length;
      mark(st, [
        [n - 1, ctx.cond ? 'match' : 'compare'],
        [n - 2, 'compare'],
      ]);
      lift(st, n - 1, n - 2);
      message = ctx.cond
        ? { text: `${round(stack[n - 1])} ≤ ${round(stack[n - 2])}: catches up, joins the fleet`, tone: 'success' }
        : { text: `${round(stack[n - 1])} > ${round(stack[n - 2])}: slower, a new fleet`, tone: 'info' };
    }
    return visual(ctx, [carsArray(ctx, 5), st], message);
  },
};

// ════════════════════════════ Solution 2: Count fleets ════════════════════════════
const countFleets: SolutionSource = {
  name: 'Count fleets',
  approach:
    'The stack in the first solution only ever compares with its top, the slowest fleet so far. ' +
    'So keep just that time, slowest. A car that needs more time than slowest cannot catch up: it starts a new fleet ' +
    'and becomes the new slowest. Any other car joins the fleet ahead.',
  complexity: { time: 'O(n log n) for the sort', space: 'O(n) for the pairs' },
  functionName: 'carFleet',
  code: `function carFleet(target, position, speed) {
    const cars = position.map((p, i) => [p, speed[i]]);
    cars.sort((a, b) => b[0] - a[0]);
    let fleets = 0;
    let slowest = 0;
    for (const [p, s] of cars) {
        const time = (target - p) / s;
        if (time > slowest) {
            fleets++;
            slowest = time;
        }
    }
    return fleets;
}`,
  python: {
    functionName: 'car_fleet',
    code: `def car_fleet(target: int, position: list[int], speed: list[int]) -> int:
    cars = list(zip(position, speed))
    cars.sort(reverse=True)
    fleets = 0
    slowest = 0
    for p, s in cars:
        time = (target - p) / s
        if time > slowest:
            fleets += 1
            slowest = time
    return fleets`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13],
    watch: ['time', 'slowest', 'fleets'],
    iterationColumns: ['p', 's', 'time', 'fleets'],
  },
  watch: ['time', 'slowest', 'fleets'],
  iterationColumns: ['p', 's', 'time', 'fleets'],
  cases: CASES,
  visualize(ctx) {
    let message: Visual['message'];
    if (ctx.line === 3) message = { text: 'Sort by position, closest to the target first', tone: 'info' };
    if (ctx.line === 8 && ctx.kind === 'test') {
      const t = round(ctx.vars.time as number);
      const slow = round(ctx.vars.slowest as number);
      message = ctx.cond ? { text: `${t} > ${slow}: a new fleet`, tone: 'success' } : { text: `${t} ≤ ${slow}: joins the fleet ahead`, tone: 'info' };
    }
    return visual(ctx, [carsArray(ctx, 6)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const carFleet = defineProblem({
  id: 'car-fleet',
  title: 'Car Fleet',
  difficulty: 'Medium',
  category: 'Stack',
  url: 'https://neetcode.io/problems/car-fleet',
  description:
    'There are n cars on a one-lane road going to the same destination, target. position[i] and speed[i] are the position ' +
    'and speed of car i. A car cannot pass the car ahead of it. It can catch up and then drive at the same speed, forming a fleet. ' +
    'A car that catches up exactly at the destination is part of the fleet. Return the number of fleets that arrive at the destination.',
  solutions: [stackSolution, countFleets],
});
