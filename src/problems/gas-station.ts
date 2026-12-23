import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lineOf } from './dp';
import { array, lift, mark, pointer, visual } from './draw';

/*
 * Gas Station (NeetCode 150 · Greedy)
 * Drive around a circle of stations: fill gas[i] at station i, then spend cost[i] to reach the next one.
 * Find the start that completes the circle (the answer is unique), or -1.
 *
 * Two solutions:
 * - Brute force: simulate the trip from every start (O(n²))
 * - Greedy:      if the tank goes negative on the way to j, no start up to j works; restart after j (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[1, 2, 3, 4], [2, 2, 4, 1]], expected: 3 },
  { name: 'Example 2', args: [[1, 2, 3], [2, 3, 2]], expected: -1 },
];

/** gas and cost, with the station being passed and the start. */
function stations(gas: number[], cost: number[], at: number | undefined, start: number | undefined) {
  const g = array('gas', gas);
  const c = array('cost', cost, 'cost (to the next station)');
  for (const a of [g, c]) {
    if (at !== undefined && at < gas.length) {
      mark(a, [[at, 'active']]);
      lift(a, at);
    }
    pointer(a, 'start', start !== undefined && start < gas.length ? start : undefined, 'green');
  }
  pointer(g, 'at', at !== undefined && at < gas.length ? at : undefined, 'blue');
  return [g, c];
}

// ════════════════════════════ Solution 1: Brute force ════════════════════════════
const BRUTE_CODE = `function canCompleteCircuit(gas, cost) {
    const n = gas.length;
    for (let start = 0; start < n; start++) {
        let tank = 0;
        let k = 0;
        while (k < n) {
            const at = (start + k) % n;
            tank += gas[at] - cost[at];
            if (tank < 0) {
                break;
            }
            k++;
        }
        if (k === n) {
            return start;
        }
    }
    return -1;
}`;

const bruteForce: SolutionSource = {
  name: 'Brute force',
  approach:
    'Try every start. Drive around: at each station add gas and pay the cost to the next. If the tank ever drops below 0, this start fails. ' +
    'If all n legs are driven, return the start.',
  complexity: { time: 'O(n²)', space: 'O(1)' },
  functionName: 'canCompleteCircuit',
  code: BRUTE_CODE,
  python: {
    functionName: 'can_complete_circuit',
    code: `def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    n = len(gas)
    for start in range(n):
        tank = 0
        k = 0
        while k < n:
            at = (start + k) % n
            tank += gas[at] - cost[at]
            if tank < 0:
                break
            k += 1
        if k == n:
            return start
    return -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18],
    watch: ['start', 'k', 'at', 'tank'],
    iterationColumns: ['start', 'k'],
  },
  watch: ['start', 'k', 'at', 'tank'],
  iterationColumns: ['start', 'k'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const gas = v.gas as number[];
    const cost = v.cost as number[];
    const at = v.at as number | undefined;
    let message: Visual['message'];
    if (ctx.line === lineOf(BRUTE_CODE, 'if (tank < 0)') && ctx.kind === 'test') {
      message = ctx.cond ? { text: `The tank would be ${v.tank} before the next station: start ${v.start} fails`, tone: 'danger' } : { text: `Tank after leaving ${at}: ${v.tank}`, tone: 'info' };
    }
    if (ctx.line === lineOf(BRUTE_CODE, 'return start')) message = { text: `From ${v.start} the whole circle works`, tone: 'success' };
    return visual(ctx, stations(gas, cost, at, v.start as number | undefined), message);
  },
};

// ════════════════════════════ Solution 2: Greedy ════════════════════════════
const GREEDY_CODE = `function canCompleteCircuit(gas, cost) {
    let total = 0;
    let tank = 0;
    let start = 0;
    for (let i = 0; i < gas.length; i++) {
        total += gas[i] - cost[i];
        tank += gas[i] - cost[i];
        if (tank < 0) {
            tank = 0;
            start = i + 1;
        }
    }
    return total < 0 ? -1 : start;
}`;

const greedy: SolutionSource = {
  name: 'Greedy',
  approach:
    'If the total gas is less than the total cost, no start works. Otherwise one does. Drive from start, adding gas[i] - cost[i] to tank. ' +
    'If tank drops below 0 at i, no start from start..i can pass i (each arrives with no more gas than start did). So the next start is i + 1. ' +
    'The last start chosen is the answer.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'canCompleteCircuit',
  code: GREEDY_CODE,
  python: {
    functionName: 'can_complete_circuit',
    code: `def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    total = 0
    tank = 0
    start = 0
    for i in range(len(gas)):
        total += gas[i] - cost[i]
        tank += gas[i] - cost[i]
        if tank < 0:
            tank = 0
            start = i + 1
    return start if total >= 0 else -1`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13],
    watch: ['i', 'tank', 'total', 'start'],
    iterationColumns: ['i', 'tank', 'start'],
  },
  watch: ['i', 'tank', 'total', 'start'],
  iterationColumns: ['i', 'tank', 'start'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const gas = v.gas as number[];
    const cost = v.cost as number[];
    let message: Visual['message'];
    if (ctx.line === lineOf(GREEDY_CODE, 'if (tank < 0)') && ctx.kind === 'test' && ctx.cond) message = { text: `The tank is ${v.tank} after ${v.i}: no start up to ${v.i} works. Try ${(v.i as number) + 1}`, tone: 'warning' };
    if (ctx.line === lineOf(GREEDY_CODE, 'return total')) message = (v.total as number) < 0 ? { text: `Total gas minus cost is ${v.total}: impossible`, tone: 'danger' } : { text: `Total is ${v.total} ≥ 0, so start ${v.start} works`, tone: 'success' };
    return visual(ctx, stations(gas, cost, v.i as number | undefined, v.start as number | undefined), message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const gasStation = defineProblem({
  id: 'gas-station',
  title: 'Gas Station',
  difficulty: 'Medium',
  category: 'Greedy',
  url: 'https://neetcode.io/problems/gas-station',
  description:
    'There are n gas stations on a circle. Station i has gas[i] gas, and driving from it to the next station costs cost[i]. ' +
    'You start with an empty tank. Return the index of the station to start from to drive around once, or -1 if no start works.',
  solutions: [bruteForce, greedy],
});
