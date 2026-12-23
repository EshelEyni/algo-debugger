import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, visual } from './draw';

/*
 * Generate Parentheses (NeetCode 150 · Stack)
 * Build strings one bracket at a time. A "(" is allowed while open < n. A ")" is allowed while close < open.
 * Following those two rules, every finished string is valid. Two solutions:
 * - Stack (depth first): an explicit stack of partial strings. It does what recursion would do, one step at a time.
 * - Level by level:      grow every partial string by one bracket per round, 2n rounds
 *
 * The app steps one function and not recursive calls, so both solutions use loops instead of recursion.
 * Both find the strings in the same order, so `expected` lists them in that order.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [1], expected: ['()'] },
  { name: 'n = 2', args: [2], expected: ['(())', '()()'] },
  { name: 'Example 2', args: [3], expected: ['((()))', '(()())', '(())()', '()(())', '()()()'] },
];

/** A list of [string, open, close] items, drawn as the strings with open/close under them. */
function partials(id: string, items: Value[] | undefined, label: string) {
  if (!items) return undefined;
  const list = items as [string, number, number][];
  return {
    ...array(id, list.map((x) => x[0] || '""'), label),
    indexLabels: list.map((x) => `${x[1]}(${x[2]})`),
  };
}

// ════════════════════════════ Solution 1: Stack (depth first) ════════════════════════════
const dfs: SolutionSource = {
  name: 'Stack (depth first)',
  approach:
    'Keep a stack of partial strings, each with its count of open and close brackets. Pop one. ' +
    'If it has 2n characters, it is done. Otherwise push its next steps: add ")" if close < open, and "(" if open < n. ' +
    '"(" is pushed last, so it is popped first. That finds the strings in sorted order, like recursion would.',
  complexity: { time: 'O(4ⁿ / √n)', space: 'O(n) per partial string' },
  functionName: 'generateParenthesis',
  code: `function generateParenthesis(n) {
    const res = [];
    const stack = [['', 0, 0]];
    while (stack.length > 0) {
        const [cur, open, close] = stack.pop();
        if (cur.length === 2 * n) {
            res.push(cur);
            continue;
        }
        if (close < open) {
            stack.push([cur + ')', open, close + 1]);
        }
        if (open < n) {
            stack.push([cur + '(', open + 1, close]);
        }
    }
    return res;
}`,
  python: {
    functionName: 'generate_parenthesis',
    code: `def generate_parenthesis(n: int) -> list[str]:
    res = []
    stack = [("", 0, 0)]
    while stack:
        cur, open_count, close_count = stack.pop()
        if len(cur) == 2 * n:
            res.append(cur)
            continue
        if close_count < open_count:
            stack.append((cur + ")", open_count, close_count + 1))
        if open_count < n:
            stack.append((cur + "(", open_count + 1, close_count))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 13, 14, 17],
    vars: { open_count: 'open', close_count: 'close' },
    watch: ['cur', 'open_count', 'close_count', 'res'],
    iterationColumns: ['cur', 'open_count', 'close_count'],
  },
  watch: ['cur', 'open', 'close', 'res'],
  iterationColumns: ['cur', 'open', 'close'],
  cases: CASES,
  visualize(ctx) {
    const st = partials('stack-strings', ctx.vars.stack as Value[] | undefined, 'stack (top →), open(close) below');
    if (st && st.values.length > 0 && (ctx.line === 11 || ctx.line === 14 || ctx.line === 4)) {
      mark(st, [[st.values.length - 1, ctx.line === 4 ? 'active' : 'match']]);
      lift(st, st.values.length - 1);
    }
    const res = ctx.vars.res as string[] | undefined;
    let message: Visual['message'];
    const cur = ctx.vars.cur as string | undefined;
    if (ctx.line === 6 && ctx.kind === 'test' && cur !== undefined) {
      message = ctx.cond ? { text: `"${cur}" is complete`, tone: 'success' } : { text: `Extend "${cur}"`, tone: 'info' };
    }
    return visual(ctx, [st, res ? array('res', res) : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Level by level ════════════════════════════
const levels: SolutionSource = {
  name: 'Level by level',
  approach:
    'Start with one empty string. In each of 2n rounds, grow every partial string by one bracket, following the same two rules, ' +
    'into a new list. After 2n rounds, every string is complete. ' +
    'This is breadth first: all strings grow together, instead of finishing one string before the next.',
  complexity: { time: 'O(4ⁿ / √n)', space: 'O(4ⁿ / √n) for the widest level' },
  functionName: 'generateParenthesis',
  code: `function generateParenthesis(n) {
    let level = [['', 0, 0]];
    for (let step = 0; step < 2 * n; step++) {
        const next = [];
        for (const [cur, open, close] of level) {
            if (open < n) {
                next.push([cur + '(', open + 1, close]);
            }
            if (close < open) {
                next.push([cur + ')', open, close + 1]);
            }
        }
        level = next;
    }
    return level.map((item) => item[0]);
}`,
  python: {
    functionName: 'generate_parenthesis',
    code: `def generate_parenthesis(n: int) -> list[str]:
    level = [("", 0, 0)]
    for step in range(2 * n):
        next_level = []
        for cur, open_count, close_count in level:
            if open_count < n:
                next_level.append((cur + "(", open_count + 1, close_count))
            if close_count < open_count:
                next_level.append((cur + ")", open_count, close_count + 1))
        level = next_level
    return [cur for cur, _, _ in level]`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 13, 15],
    vars: { next_level: 'next', open_count: 'open', close_count: 'close' },
    watch: ['cur', 'open_count', 'close_count', 'len(next_level)'],
    iterationColumns: ['step', 'len(level)'],
  },
  watch: ['cur', 'open', 'close', 'next.length'],
  iterationColumns: ['step', 'level.length'],
  cases: CASES,
  visualize(ctx) {
    const lv = partials('level-strings', ctx.vars.level as Value[] | undefined, 'level, open(close) below');
    const nx = partials('next-strings', ctx.vars.next as Value[] | undefined, 'next');
    if (lv && ctx.loop?.line === 5) {
      const k = ctx.loop.index;
      mark(lv, [[k, 'active']]);
      lift(lv, k);
    }
    if (nx && nx.values.length > 0 && (ctx.line === 9 || ctx.line === 12)) mark(nx, [[nx.values.length - 1, 'match']]);
    let message: Visual['message'];
    if (ctx.line === 13) message = { text: `Round ${(ctx.vars.step as number) + 1}: ${(ctx.vars.next as Value[]).length} strings`, tone: 'info' };
    return visual(ctx, [lv, ctx.line >= 4 && ctx.line <= 13 ? nx : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const generateParentheses = defineProblem({
  id: 'generate-parentheses',
  title: 'Generate Parentheses',
  difficulty: 'Medium',
  category: 'Stack',
  url: 'https://neetcode.io/problems/generate-parentheses',
  description:
    'You are given an integer n. Return all well-formed parentheses strings that you can generate with n pairs of parentheses. ' +
    'You may return the answer in any order.',
  solutions: [dfs, levels],
});
