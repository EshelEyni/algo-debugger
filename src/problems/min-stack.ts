import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';

/*
 * Min Stack (NeetCode 150 · Stack)
 * The problem is a class with push, pop, top and getMin. The app steps one function, so each solution
 * is written as a function that runs a list of calls, like the problem's examples:
 *   ops  = ["MinStack", "push", "push", ...]
 *   args = [[], [1], [2], ...]
 * Each branch of the if chain is the body of one method, so every line of every method is stepped.
 *
 * Two solutions:
 * - Scan for min: getMin walks the whole stack (O(n) per getMin)
 * - Two stacks:   minStack[i] is the min of stack[0..i], so getMin is its top (O(1) for everything)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'top', 'getMin'],
      [[], [1], [2], [0], [], [], [], []],
    ],
    expected: [null, null, null, null, 0, null, 2, 1],
  },
  {
    name: 'Negatives',
    args: [
      ['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'getMin'],
      [[], [-2], [0], [-3], [], [], []],
    ],
    expected: [null, null, null, null, -3, null, -2],
  },
];

/** The list of calls, with a pointer on the current one. */
function opsArray(ctx: { vars: Record<string, Value> }) {
  const ops = ctx.vars.ops as string[];
  const args = ctx.vars.args as Value[][];
  const i = ctx.vars.i as number | undefined;
  // The method name in the cell, its argument under it (the pointer shows the index).
  const a = { ...array('calls', ops, 'calls (argument below)'), indexLabels: args.map((x) => x.join(', ')) };
  pointer(a, 'i', i, 'blue');
  if (i !== undefined && i < ops.length) {
    mark(a, [...range(0, i, 'done'), [i, 'active']]);
    lift(a, i);
  }
  return a;
}

const stackArray = (id: string, values: Value[] | undefined, label: string) => (values ? array(id, values, label) : undefined);

// ════════════════════════════ Solution 1: Scan for min ════════════════════════════
const scan: SolutionSource = {
  name: 'Scan for min',
  approach:
    'Use a plain array as the stack. push, pop and top are O(1). getMin looks at every value in the stack and keeps the smallest, ' +
    'so it is O(n). It works, but the problem asks for O(1) getMin.',
  complexity: { time: 'O(1) push, pop, top · O(n) getMin', space: 'O(n)' },
  functionName: 'runMinStack',
  code: `function runMinStack(ops, args) {
    const stack = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'MinStack') {
            out.push(null);
        } else if (op === 'push') {
            stack.push(args[i][0]);
            out.push(null);
        } else if (op === 'pop') {
            stack.pop();
            out.push(null);
        } else if (op === 'top') {
            out.push(stack[stack.length - 1]);
        } else if (op === 'getMin') {
            let min = stack[0];
            for (let j = 1; j < stack.length; j++) {
                min = Math.min(min, stack[j]);
            }
            out.push(min);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_min_stack',
    approach:
      'Use a plain list as the stack. append, pop and stack[-1] are O(1). getMin looks at every value in the stack and keeps the smallest, ' +
      'so it is O(n). In Python, min(stack) does the same scan in one call. It works, but the problem asks for O(1) getMin.',
    code: `def run_min_stack(ops: list[str], args: list[list[int]]) -> list[int | None]:
    stack = []
    out = []
    for i, op in enumerate(ops):
        if op == "MinStack":
            out.append(None)
        elif op == "push":
            stack.append(args[i][0])
            out.append(None)
        elif op == "pop":
            stack.pop()
            out.append(None)
        elif op == "top":
            out.append(stack[-1])
        elif op == "getMin":
            min_val = stack[0]
            for j in range(1, len(stack)):
                min_val = min(min_val, stack[j])
            out.append(min_val)
    return out`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 24],
    vars: { min_val: 'min' },
    watch: ['op', 'stack', 'min_val', 'out'],
    iterationColumns: ['op', 'stack', 'out'],
  },
  watch: ['op', 'stack', 'min', 'out'],
  iterationColumns: ['op', 'stack', 'out'],
  cases: CASES,
  visualize(ctx) {
    const stack = ctx.vars.stack as number[] | undefined;
    const st = stackArray('stack', stack, 'stack (top →)');
    let message: Visual['message'];
    if (st && ctx.loop?.line === 18) {
      const j = ctx.vars.j as number;
      pointer(st, 'j', j, 'orange');
      mark(st, [...range(0, j, 'done'), [j, 'compare']]);
      lift(st, j);
    }
    if (ctx.line === 21) message = { text: `getMin() = ${ctx.vars.min}`, tone: 'success' };
    if (ctx.line === 15 && stack) message = { text: `top() = ${stack[stack.length - 1]}`, tone: 'success' };
    const out = ctx.vars.out as Value[] | undefined;
    return visual(ctx, [opsArray(ctx), st, out ? array('out', out) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Two stacks ════════════════════════════
const twoStacks: SolutionSource = {
  name: 'Two stacks',
  approach:
    'Keep a second stack, minStack, the same height as stack. minStack[i] is the smallest value in stack[0..i]. ' +
    'On push, the new min is the smaller of the new value and the old min. On pop, pop both stacks, and the old min is back on top. ' +
    'getMin is just the top of minStack, so every call is O(1).',
  complexity: { time: 'O(1) for every call', space: 'O(n) for the two stacks' },
  functionName: 'runMinStack',
  code: `function runMinStack(ops, args) {
    const stack = [];
    const minStack = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'MinStack') {
            out.push(null);
        } else if (op === 'push') {
            const val = args[i][0];
            stack.push(val);
            const min = minStack.length === 0 ? val : Math.min(val, minStack[minStack.length - 1]);
            minStack.push(min);
            out.push(null);
        } else if (op === 'pop') {
            stack.pop();
            minStack.pop();
            out.push(null);
        } else if (op === 'top') {
            out.push(stack[stack.length - 1]);
        } else if (op === 'getMin') {
            out.push(minStack[minStack.length - 1]);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_min_stack',
    approach:
      'Keep a second stack, min_stack, the same height as stack. min_stack[i] is the smallest value in stack[0..i]. ' +
      'On push, the new min is the smaller of the new value and the old min. On pop, pop both stacks, and the old min is back on top. ' +
      'getMin is just the top of min_stack, min_stack[-1], so every call is O(1).',
    code: `def run_min_stack(ops: list[str], args: list[list[int]]) -> list[int | None]:
    stack = []
    min_stack = []
    out = []
    for i, op in enumerate(ops):
        if op == "MinStack":
            out.append(None)
        elif op == "push":
            val = args[i][0]
            stack.append(val)
            min_val = min(val, min_stack[-1]) if min_stack else val
            min_stack.append(min_val)
            out.append(None)
        elif op == "pop":
            stack.pop()
            min_stack.pop()
            out.append(None)
        elif op == "top":
            out.append(stack[-1])
        elif op == "getMin":
            out.append(min_stack[-1])
    return out`,
    lines: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25],
    vars: { min_stack: 'minStack', min_val: 'min' },
    watch: ['op', 'stack', 'min_stack', 'out'],
    iterationColumns: ['op', 'stack', 'min_stack', 'out'],
  },
  watch: ['op', 'stack', 'minStack', 'out'],
  iterationColumns: ['op', 'stack', 'minStack', 'out'],
  cases: CASES,
  visualize(ctx) {
    const stack = ctx.vars.stack as number[] | undefined;
    const minStack = ctx.vars.minStack as number[] | undefined;
    const st = stackArray('stack', stack, 'stack (top →)');
    const ms = stackArray('minStack', minStack, 'minStack (top = min so far)');
    let message: Visual['message'];
    // Highlights the top cell of a stack.
    const top = (a: typeof st) => {
      if (!a || a.values.length === 0) return;
      mark(a, [[a.values.length - 1, 'match']]);
      lift(a, a.values.length - 1);
    };
    if (ctx.line === 20) {
      top(st);
      message = { text: `top() = ${stack![stack!.length - 1]}`, tone: 'success' };
    }
    if (ctx.line === 22) {
      top(ms);
      message = { text: `getMin() = ${minStack![minStack!.length - 1]}`, tone: 'success' };
    }
    if (ctx.line === 13) message = { text: `min of ${ctx.vars.val} and the old min = ${ctx.vars.min}`, tone: 'info' };
    const out = ctx.vars.out as Value[] | undefined;
    return visual(ctx, [opsArray(ctx), st, ms, out ? array('out', out) : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const minStack = defineProblem({
  id: 'min-stack',
  title: 'Min Stack',
  difficulty: 'Medium',
  category: 'Stack',
  url: 'https://neetcode.io/problems/minimum-stack',
  description:
    'Design a stack class that supports push, pop, top, and getMin, each in O(1) time. ' +
    'MinStack() initializes the stack. push(val) pushes val. pop() removes the top element. top() gets the top element. ' +
    'getMin() gets the minimum element in the stack. pop, top and getMin are only called on non-empty stacks. ' +
    'Here each solution runs a list of calls (ops) with their arguments (args) and returns what each call returned.',
  solutions: [scan, twoStacks],
});
