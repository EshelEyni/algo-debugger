import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, upTo, visual } from './draw';

/*
 * Evaluate Reverse Polish Notation (NeetCode 150 · Stack)
 * In RPN an operator comes after its two numbers: ["1", "2", "+"] means 1 + 2. Two solutions:
 * - Reduce in place: find the first operator, replace it and its two numbers with the result, repeat (O(n²))
 * - Stack:           push numbers; an operator pops two numbers and pushes the result (O(n))
 *
 * Division truncates toward zero, so it uses Math.trunc(a / b).
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [['1', '2', '+', '3', '*', '4', '-']], expected: 5 },
  { name: 'Division', args: [['4', '13', '5', '/', '+']], expected: 6 },
  { name: 'Negative division', args: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], expected: 22 },
];

const isOp = (t: string) => t === '+' || t === '-' || t === '*' || t === '/';

// ════════════════════════════ Solution 1: Reduce in place ════════════════════════════
const reduce: SolutionSource = {
  name: 'Reduce in place',
  approach:
    'The first operator from the left always has its two numbers right before it. ' +
    'Compute it, and replace the three tokens with the result. Repeat until one token is left. ' +
    'Each pass starts again from the left, so this is O(n²).',
  complexity: { time: 'O(n²)', space: 'O(1) extra (changes tokens)' },
  functionName: 'evalRPN',
  code: `function evalRPN(tokens) {
    while (tokens.length > 1) {
        for (let i = 0; i < tokens.length; i++) {
            const t = tokens[i];
            if (t === '+' || t === '-' || t === '*' || t === '/') {
                const a = Number(tokens[i - 2]);
                const b = Number(tokens[i - 1]);
                let result;
                if (t === '+') {
                    result = a + b;
                } else if (t === '-') {
                    result = a - b;
                } else if (t === '*') {
                    result = a * b;
                } else {
                    result = Math.trunc(a / b);
                }
                tokens.splice(i - 2, 3, String(result));
                break;
            }
        }
    }
    return Number(tokens[0]);
}`,
  python: {
    functionName: 'eval_rpn',
    approach:
      'The first operator from the left always has its two numbers right before it. ' +
      'Compute it, and replace the three tokens with the result. A slice assignment does that in one line. ' +
      'Repeat until one token is left. Each pass starts again from the left, so this is O(n²). ' +
      'int(a / b) cuts toward zero, as the problem asks. a // b would round down: -7 // 2 is -4, not -3.',
    code: `def eval_rpn(tokens: list[str]) -> int:
    while len(tokens) > 1:
        for i, t in enumerate(tokens):
            if t in {"+", "-", "*", "/"}:
                a = int(tokens[i - 2])
                b = int(tokens[i - 1])
                if t == "+":
                    result = a + b
                elif t == "-":
                    result = a - b
                elif t == "*":
                    result = a * b
                else:
                    result = int(a / b)
                tokens[i - 2 : i + 1] = [str(result)]
                break
    return int(tokens[0])`,
    lines: [1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 23],
    watch: ['t', 'a', 'b', 'result'],
    iterationColumns: ['tokens'],
  },
  watch: ['t', 'a', 'b', 'result'],
  iterationColumns: ['tokens'],
  cases: CASES,
  visualize(ctx) {
    const tokens = ctx.vars.tokens as string[];
    const i = ctx.vars.i as number | undefined;
    const a = array('tokens', tokens);
    mark(a, tokens.flatMap((t, k) => (isOp(t) ? [[k, 'compare'] as const] : [])));
    let message: Visual['message'];
    if (i !== undefined && i < tokens.length && ctx.line >= 4 && ctx.line <= 18) {
      pointer(a, 'i', i, 'blue');
      lift(a, i);
      if (ctx.line >= 6 && isOp(tokens[i])) {
        mark(a, [
          [i - 2, 'active'],
          [i - 1, 'active'],
          [i, 'match'],
        ]);
        lift(a, i - 2, i - 1, i);
      }
      if (ctx.line === 18) message = { text: `${tokens[i - 2]} ${tokens[i]} ${tokens[i - 1]} = ${ctx.vars.result}`, tone: 'success' };
    }
    // The splice is done: the result is where the first number was.
    if (i !== undefined && ctx.line === 18) a.cells = [{ index: i - 2, state: 'match' }];
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Stack ════════════════════════════
const stackSolution: SolutionSource = {
  name: 'Stack',
  approach:
    'Read the tokens left to right. Push each number. An operator works on the two most recent numbers: ' +
    'pop b, pop a (in that order), and push a op b. At the end, the stack holds one number, the answer.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'evalRPN',
  code: `function evalRPN(tokens) {
    const stack = [];
    for (const t of tokens) {
        if (t === '+' || t === '-' || t === '*' || t === '/') {
            const b = stack.pop();
            const a = stack.pop();
            if (t === '+') {
                stack.push(a + b);
            } else if (t === '-') {
                stack.push(a - b);
            } else if (t === '*') {
                stack.push(a * b);
            } else {
                stack.push(Math.trunc(a / b));
            }
        } else {
            stack.push(Number(t));
        }
    }
    return stack[0];
}`,
  python: {
    functionName: 'eval_rpn',
    approach:
      'Read the tokens left to right. Push each number. An operator works on the two most recent numbers: ' +
      'pop b, pop a (in that order), and push a op b. At the end, the stack holds one number, the answer. ' +
      'int(a / b) cuts toward zero, as the problem asks. a // b would round down: -7 // 2 is -4, not -3.',
    code: `def eval_rpn(tokens: list[str]) -> int:
    stack = []
    for t in tokens:
        if t in {"+", "-", "*", "/"}:
            b = stack.pop()
            a = stack.pop()
            if t == "+":
                stack.append(a + b)
            elif t == "-":
                stack.append(a - b)
            elif t == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 20],
    watch: ['t', 'a', 'b', 'stack'],
    iterationColumns: ['t', 'stack'],
  },
  watch: ['t', 'a', 'b', 'stack'],
  iterationColumns: ['t', 'stack'],
  cases: CASES,
  visualize(ctx) {
    const tokens = ctx.vars.tokens as string[];
    const a = array('tokens', tokens);
    mark(a, tokens.flatMap((t, k) => (isOp(t) ? [[k, 'compare'] as const] : [])));
    let message: Visual['message'];
    if (ctx.loop?.line === 3) {
      const i = ctx.loop.index;
      pointer(a, 't', i, 'blue');
      mark(a, upTo(Math.min(i, tokens.length), 'done'));
      if (i < tokens.length) {
        mark(a, [[i, 'active']]);
        lift(a, i);
      }
    }
    const stack = ctx.vars.stack as number[] | undefined;
    const st = stack ? array('stack', stack, 'stack (top →)') : undefined;
    const t = ctx.vars.t as string | undefined;
    if (st && t !== undefined && isOp(t) && ctx.line >= 7 && ctx.line <= 14) {
      message = { text: `${ctx.vars.a} ${t} ${ctx.vars.b}`, tone: 'info' };
    }
    return visual(ctx, [a, st], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const evaluateReversePolishNotation = defineProblem({
  id: 'evaluate-reverse-polish-notation',
  title: 'Evaluate Reverse Polish Notation',
  difficulty: 'Medium',
  category: 'Stack',
  url: 'https://neetcode.io/problems/evaluate-reverse-polish-notation',
  description:
    'You are given an array of strings tokens that represents a valid arithmetic expression in Reverse Polish Notation. ' +
    'Return the integer that represents the evaluation of the expression. The operators are "+", "-", "*" and "/". ' +
    'Division between two integers always truncates toward zero.',
  solutions: [reduce, stackSolution],
});
