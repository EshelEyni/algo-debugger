import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { classCalls, classResults, field } from './design';

/*
 * Min Stack (NeetCode 150 · Stack)
 * Each solution is a class with push, pop, top and getMin. A test case is a list of calls, like the problem's examples:
 *   ops  = ["MinStack", "push", "push", ...]
 *   args = [[], [1], [2], ...]
 * The app creates the object and makes the calls one by one. It steps through every line of every method.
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

const stackArray = (id: string, values: Value[] | undefined, label: string) => (values ? array(id, values, label) : undefined);

/** Highlights the top cell of a stack. */
function showTop(a: ReturnType<typeof stackArray>) {
  if (!a || a.values.length === 0) return;
  mark(a, [[a.values.length - 1, 'match']]);
  lift(a, a.values.length - 1);
}

/** "top() = 2", on the return line and on the last step of top and getMin. */
function answer(ctx: StepContext, value: Value | undefined): Visual['message'] {
  return { text: `${ctx.method!.name}() = ${value}`, tone: 'success' };
}

// ════════════════════════════ Solution 1: Scan for min ════════════════════════════
const scan: SolutionSource = {
  name: 'Scan for min',
  approach:
    'Use a plain array as the stack. push, pop and top are O(1). getMin looks at every value in the stack and keeps the smallest, ' +
    'so it is O(n). It works, but the problem asks for O(1) getMin.',
  complexity: { time: 'O(1) push, pop, top · O(n) getMin', space: 'O(n)' },
  functionName: 'MinStack',
  code: `class MinStack {
    constructor() {
        this.stack = [];
    }

    push(val) {
        this.stack.push(val);
    }

    pop() {
        this.stack.pop();
    }

    top() {
        return this.stack[this.stack.length - 1];
    }

    getMin() {
        let min = this.stack[0];
        for (let j = 1; j < this.stack.length; j++) {
            min = Math.min(min, this.stack[j]);
        }
        return min;
    }
}`,
  python: {
    functionName: 'MinStack',
    approach:
      'Use a plain list as the stack. append, pop and stack[-1] are O(1). getMin looks at every value in the stack and keeps the smallest, ' +
      'so it is O(n). In Python, min(stack) does the same scan in one call. It works, but the problem asks for O(1) getMin.',
    code: `class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, val: int) -> None:
        self.stack.append(val)

    def pop(self) -> None:
        self.stack.pop()

    def top(self) -> int:
        return self.stack[-1]

    def getMin(self) -> int:
        min_val = self.stack[0]
        for j in range(1, len(self.stack)):
            min_val = min(min_val, self.stack[j])
        return min_val`,
    lines: [1, 2, 3, 0, 6, 7, 0, 10, 11, 0, 14, 15, 0, 18, 19, 20, 21, 23],
    vars: { self: 'this', min_val: 'min' },
    watch: ['self.stack', 'min_val'],
    iterationColumns: ['self.stack'],
  },
  watch: ['this.stack', 'min'],
  iterationColumns: ['this.stack'],
  cases: CASES,
  visualize(ctx) {
    const stack = field<number[]>(ctx, 'stack');
    const st = stackArray('stack', stack, 'stack (top →)');
    let message: Visual['message'];
    if (st && ctx.loop?.line === 20) {
      const j = ctx.vars.j as number;
      pointer(st, 'j', j, 'orange');
      mark(st, [...range(0, j, 'done'), [j, 'compare']]);
      lift(st, j);
    }
    if (ctx.kind === 'line' && ctx.line === 15) {
      showTop(st);
      message = answer(ctx, stack?.at(-1));
    }
    if (ctx.kind === 'line' && ctx.line === 23) message = answer(ctx, ctx.vars.min);
    return visual(ctx, [classCalls(ctx, 'calls (argument below)'), st, classResults(ctx)], message);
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
  functionName: 'MinStack',
  code: `class MinStack {
    constructor() {
        this.stack = [];
        this.minStack = [];
    }

    push(val) {
        this.stack.push(val);
        let min = val;
        if (this.minStack.length > 0) {
            min = Math.min(val, this.minStack[this.minStack.length - 1]);
        }
        this.minStack.push(min);
    }

    pop() {
        this.stack.pop();
        this.minStack.pop();
    }

    top() {
        return this.stack[this.stack.length - 1];
    }

    getMin() {
        return this.minStack[this.minStack.length - 1];
    }
}`,
  python: {
    functionName: 'MinStack',
    approach:
      'Keep a second stack, min_stack, the same height as stack. min_stack[i] is the smallest value in stack[0..i]. ' +
      'On push, the new min is the smaller of the new value and the old min. On pop, pop both stacks, and the old min is back on top. ' +
      'getMin is just the top of min_stack, min_stack[-1], so every call is O(1).',
    code: `class MinStack:
    def __init__(self):
        self.stack = []
        self.min_stack = []

    def push(self, val: int) -> None:
        self.stack.append(val)
        min_val = val
        if self.min_stack:
            min_val = min(val, self.min_stack[-1])
        self.min_stack.append(min_val)

    def pop(self) -> None:
        self.stack.pop()
        self.min_stack.pop()

    def top(self) -> int:
        return self.stack[-1]

    def getMin(self) -> int:
        return self.min_stack[-1]`,
    lines: [1, 2, 3, 4, 0, 7, 8, 9, 10, 11, 13, 0, 16, 17, 18, 0, 21, 22, 0, 25, 26],
    vars: { self: 'this', min_stack: 'minStack', min_val: 'min' },
    // The fields of the object, with their JavaScript names.
    convert: (v) => {
      const self = v.this as Record<string, Value> | undefined;
      if (!self || !('min_stack' in self)) return v;
      return { ...v, this: { stack: self.stack, minStack: self.min_stack } };
    },
    watch: ['self.stack', 'self.min_stack', 'min_val'],
    iterationColumns: ['self.stack', 'self.min_stack'],
  },
  watch: ['this.stack', 'this.minStack', 'min'],
  iterationColumns: ['this.stack', 'this.minStack'],
  cases: CASES,
  visualize(ctx) {
    const stack = field<number[]>(ctx, 'stack');
    const minStack = field<number[]>(ctx, 'minStack');
    const st = stackArray('stack', stack, 'stack (top →)');
    const ms = stackArray('minStack', minStack, 'minStack (top = min so far)');
    let message: Visual['message'];
    if (ctx.kind === 'line' && ctx.line === 22) {
      showTop(st);
      message = answer(ctx, stack?.at(-1));
    }
    if (ctx.kind === 'line' && ctx.line === 26) {
      showTop(ms);
      message = answer(ctx, minStack?.at(-1));
    }
    if (ctx.kind === 'line' && ctx.line === 13) message = { text: `min so far = ${ctx.vars.min}`, tone: 'info' };
    return visual(ctx, [classCalls(ctx, 'calls (argument below)'), st, ms, classResults(ctx)], message);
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
    'Each test case is a list of calls (ops) with their arguments (args). The result shows what each call returned, or null.',
  solutions: [scan, twoStacks],
});
