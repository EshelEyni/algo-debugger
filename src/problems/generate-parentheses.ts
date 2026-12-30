import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { afterPush, array, mark, value, visual } from './draw';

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
  { name: 'Example 2', args: [2], expected: ['(())', '()()'] },
  { name: 'Example 3', args: [3], expected: ['((()))', '(()())', '(())()', '()(())', '()()()'] },
];

/** A list of [string, open, close] items. Each box shows the whole item. */
const items = (name: string, list: Value[] | undefined) => (list ? array(name, list) : undefined);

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
        // Add ")" only if there is a "(" that is not closed yet.
        if (close < open) {
            stack.push([cur + ')', open, close + 1]);
        }
        // Add "(" only if we have not used all n of them.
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
        # Add ")" only if there is a "(" that is not closed yet.
        if close_count < open_count:
            stack.append((cur + ")", open_count, close_count + 1))
        # Add "(" only if we have not used all n of them.
        if open_count < n:
            stack.append((cur + "(", open_count + 1, close_count))
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 0, 11, 12, 0, 15, 16, 19],
    vars: { open_count: 'open', close_count: 'close' },
    watch: ['cur', 'open_count', 'close_count', 'res'],
    iterationColumns: ['cur', 'open_count', 'close_count'],
  },
  watch: ['cur', 'open', 'close', 'res'],
  iterationColumns: ['cur', 'open', 'close'],
  cases: CASES,
  visualize(ctx) {
    // On a push line, the new item is already drawn at the end, in green.
    const st = ctx.line === 12 || ctx.line === 16 ? afterPush(ctx, 'stack') : items('stack', ctx.vars.stack as Value[] | undefined);
    // The top item is the next one to pop.
    if (st && st.values.length > 0 && (ctx.line === 4 || ctx.line === 5)) mark(st, [[st.values.length - 1, 'active']]);
    // The popped item, from the pop to the end of the round. A condition colors the values it checks: green for true, red for false.
    const popped = ctx.line >= 6 && ctx.line <= 16;
    const [curBox, openBox, closeBox] = ['cur', 'open', 'close'].map((name) => value(name, popped ? ctx.vars[name] : undefined));
    if (ctx.kind === 'test') {
      const checked = ctx.line === 6 ? [curBox] : ctx.line === 11 ? [closeBox, openBox] : [openBox];
      for (const box of checked) mark(box, [[0, ctx.cond ? 'match' : 'mismatch']]);
    }
    const res = ctx.vars.res as string[] | undefined;
    const resBox = ctx.line === 7 ? afterPush(ctx, 'res') : res && array('res', res);
    let message: Visual['message'];
    const cur = ctx.vars.cur as string | undefined;
    if (ctx.line === 6 && ctx.kind === 'test' && cur !== undefined) {
      message = ctx.cond ? { text: `"${cur}" is complete`, tone: 'success' } : { text: `Extend "${cur}"`, tone: 'info' };
    }
    return visual(ctx, [resBox, st, curBox, openBox, closeBox], message);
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
    const lv = items('level', ctx.vars.level as Value[] | undefined);
    const nx = items('next', ctx.vars.next as Value[] | undefined);
    if (lv && ctx.loop?.line === 5) {
      const k = ctx.loop.index;
      mark(lv, [[k, 'active']]);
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
