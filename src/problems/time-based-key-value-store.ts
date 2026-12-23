import type { ArrayVisual, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, searchRange, visual } from './draw';

/*
 * Time Based Key-Value Store (NeetCode 150 · Binary Search)
 * The problem is a class with set and get. The app steps one function, so each solution is written as a function
 * that runs a list of calls, like the problem's example:
 *   ops  = ["TimeMap", "set", "get", ...]
 *   args = [[], ["alice", "happy", 1], ["alice", 1], ...]
 * Each branch of the if chain is the body of one method, so every line of every method is stepped.
 *
 * Each key keeps a list of [timestamp, value] pairs. set timestamps always increase, so each list is sorted. Two solutions:
 * - Linear scan:   get walks the whole list for the last timestamp <= time (O(n) per get)
 * - Binary search: get binary-searches the sorted list (O(log n) per get)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['TimeMap', 'set', 'get', 'get', 'set', 'get'],
      [[], ['alice', 'happy', 1], ['alice', 1], ['alice', 2], ['alice', 'sad', 3], ['alice', 3]],
    ],
    expected: [null, null, 'happy', 'happy', null, 'sad'],
  },
  {
    name: 'Too early and unknown key',
    args: [
      ['TimeMap', 'set', 'get', 'get', 'set', 'get', 'get'],
      [[], ['a', 'x', 5], ['a', 4], ['b', 5], ['a', 'y', 10], ['a', 7], ['a', 10]],
    ],
    expected: [null, null, '', '', null, 'x', 'y'],
  },
];

/** The list of calls: the method name in the cell, the arguments under it. */
function callsArray(ctx: StepContext): ArrayVisual {
  const ops = ctx.vars.ops as string[];
  const args = ctx.vars.args as Value[][];
  const i = ctx.vars.i as number | undefined;
  const a = { ...array('calls', ops, 'calls (arguments below)'), indexLabels: args.map((x) => x.join(', ')) };
  pointer(a, 'i', i, 'blue');
  if (i !== undefined && i < ops.length) {
    mark(a, [...range(0, i, 'done'), [i, 'active']]);
    lift(a, i);
  }
  return a;
}

/** The list for the current key: values in the cells, timestamps under them. */
function listArray(ctx: StepContext): ArrayVisual | undefined {
  const store = ctx.vars.store as Map<Value, Value> | undefined;
  const key = ctx.vars.key as string | undefined;
  if (!store || key === undefined || !store.has(key)) return undefined;
  const list = store.get(key) as [number, string][];
  return { ...array('list-values', list.map((x) => x[1]), `values of "${key}" (timestamp below)`), indexLabels: list.map((x) => `t=${x[0]}`) };
}

function getMessage(ctx: StepContext): Visual['message'] {
  const res = ctx.vars.res as string;
  return res === '' ? { text: `No value at or before t=${ctx.vars.time}: ""`, tone: 'warning' } : { text: `get → "${res}"`, tone: 'success' };
}

// ════════════════════════════ Solution 1: Linear scan ════════════════════════════
const linear: SolutionSource = {
  name: 'Linear scan',
  approach:
    'store maps each key to a list of [timestamp, value] pairs, in the order they were set. ' +
    'get walks the whole list and keeps the value of the last pair with timestamp <= time. set is O(1), but get is O(n).',
  complexity: { time: 'O(1) set · O(n) get', space: 'O(m · n)' },
  functionName: 'runTimeMap',
  code: `function runTimeMap(ops, args) {
    const store = new Map();
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'TimeMap') {
            out.push(null);
        } else if (op === 'set') {
            const [key, value, time] = args[i];
            if (!store.has(key)) {
                store.set(key, []);
            }
            store.get(key).push([time, value]);
            out.push(null);
        } else if (op === 'get') {
            const [key, time] = args[i];
            const list = store.get(key) || [];
            let res = '';
            for (let j = 0; j < list.length; j++) {
                if (list[j][0] <= time) {
                    res = list[j][1];
                }
            }
            out.push(res);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_time_map',
    approach:
      'store maps each key to a list of (timestamp, value) tuples, in the order they were set. ' +
      'It is a defaultdict(list), so a new key starts with an empty list by itself. ' +
      'get walks the whole list and keeps the value of the last pair with timestamp <= time. ' +
      'It reads with store.get(key, []), which does not add a missing key. set is O(1), but get is O(n).',
    code: `from collections import defaultdict


def run_time_map(ops: list[str], args: list[list]) -> list[str | None]:
    store = defaultdict(list)
    out = []
    for i, op in enumerate(ops):
        if op == "TimeMap":
            out.append(None)
        elif op == "set":
            key, value, time = args[i]
            store[key].append((time, value))
            out.append(None)
        elif op == "get":
            key, time = args[i]
            pairs = store.get(key, [])
            res = ""
            for timestamp, value in pairs:
                if timestamp <= time:
                    res = value
            out.append(res)
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 4, 6, 7, 8, 9, 13, 14, 15, 16, 17, 18, 19, 20, 21, 24, 27],
    vars: { pairs: 'list' },
    watch: ['op', 'key', 'time', 'res'],
    iterationColumns: ['op', 'out'],
  },
  watch: ['op', 'key', 'time', 'res'],
  iterationColumns: ['op', 'out'],
  cases: CASES,
  visualize(ctx) {
    const list = listArray(ctx);
    if (list && ctx.loop?.line === 19) {
      const j = ctx.loop.index;
      pointer(list, 'j', j, 'orange');
      if (j < list.values.length) {
        const t = (ctx.vars.time as number) ?? 0;
        const stamp = Number(list.indexLabels![j].slice(2));
        mark(list, [[j, stamp <= t ? 'match' : 'mismatch']]);
        lift(list, j);
      }
    }
    const message = ctx.line === 24 ? getMessage(ctx) : undefined;
    const out = ctx.vars.out as Value[] | undefined;
    return visual(ctx, [callsArray(ctx), list, out ? array('out', out) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Binary search ════════════════════════════
const binary: SolutionSource = {
  name: 'Binary search',
  approach:
    'Timestamps are set in increasing order, so each list is sorted by timestamp. ' +
    'get binary-searches it: if list[m] is at or before time, it is a candidate; save it and look right for a later one. ' +
    'Otherwise look left. set is O(1), and get is O(log n).',
  complexity: { time: 'O(1) set · O(log n) get', space: 'O(m · n)' },
  functionName: 'runTimeMap',
  code: `function runTimeMap(ops, args) {
    const store = new Map();
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'TimeMap') {
            out.push(null);
        } else if (op === 'set') {
            const [key, value, time] = args[i];
            if (!store.has(key)) {
                store.set(key, []);
            }
            store.get(key).push([time, value]);
            out.push(null);
        } else if (op === 'get') {
            const [key, time] = args[i];
            const list = store.get(key) || [];
            let res = '';
            let l = 0;
            let r = list.length - 1;
            while (l <= r) {
                const m = Math.floor((l + r) / 2);
                if (list[m][0] <= time) {
                    res = list[m][1];
                    l = m + 1;
                } else {
                    r = m - 1;
                }
            }
            out.push(res);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_time_map',
    approach:
      'Timestamps are set in increasing order, so each list of (timestamp, value) tuples is sorted. ' +
      'store is a defaultdict(list), so a new key starts with an empty list by itself. ' +
      'get binary-searches the list: if pairs[m] is at or before time, it is a candidate; save it and look right for a later one. ' +
      'Otherwise look left. set is O(1), and get is O(log n). ' +
      'The bisect module can do this search too: bisect_right gives the index just after the last timestamp <= time.',
    code: `from collections import defaultdict


def run_time_map(ops: list[str], args: list[list]) -> list[str | None]:
    store = defaultdict(list)
    out = []
    for i, op in enumerate(ops):
        if op == "TimeMap":
            out.append(None)
        elif op == "set":
            key, value, time = args[i]
            store[key].append((time, value))
            out.append(None)
        elif op == "get":
            key, time = args[i]
            pairs = store.get(key, [])
            res = ""
            l = 0
            r = len(pairs) - 1
            while l <= r:
                m = (l + r) // 2
                if pairs[m][0] <= time:
                    res = pairs[m][1]
                    l = m + 1
                else:
                    r = m - 1
            out.append(res)
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 4, 6, 7, 8, 9, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 30, 33],
    vars: { pairs: 'list' },
    watch: ['op', 'key', 'time', 'res'],
    iterationColumns: ['op', 'out'],
  },
  watch: ['op', 'key', 'time', 'res'],
  iterationColumns: ['op', 'out'],
  cases: CASES,
  visualize(ctx) {
    let list = listArray(ctx);
    if (list && ctx.line >= 21 && ctx.line <= 28) {
      const m = ctx.line >= 23 ? (ctx.vars.m as number | undefined) : undefined;
      list = searchRange(list, ctx.vars.l as number | undefined, ctx.vars.r as number | undefined, m);
    }
    let message: Visual['message'];
    if (ctx.line === 23 && ctx.kind === 'test') {
      message = { text: ctx.cond ? 'At or before time: a candidate, look right' : 'After time: look left', tone: 'info' };
    }
    if (ctx.line === 30) message = getMessage(ctx);
    const out = ctx.vars.out as Value[] | undefined;
    return visual(ctx, [callsArray(ctx), list, out ? array('out', out) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const timeBasedKeyValueStore = defineProblem({
  id: 'time-based-key-value-store',
  title: 'Time Based Key-Value Store',
  difficulty: 'Medium',
  category: 'Binary Search',
  url: 'https://neetcode.io/problems/time-based-key-value-store',
  description:
    'Implement a time-based key-value data structure that supports storing multiple values for the same key at specified timestamps, ' +
    'and retrieving the key\'s value at a specified timestamp. TimeMap() initializes the object. set(key, value, timestamp) stores the key ' +
    'with the value at the given time. get(key, timestamp) returns the most recent value of key whose timestamp is at or before timestamp, ' +
    'or "" if there is none. All set timestamps are strictly increasing. ' +
    'Here each solution runs a list of calls (ops) with their arguments (args) and returns what each call returned.',
  solutions: [linear, binary],
});
