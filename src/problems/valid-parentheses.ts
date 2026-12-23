import type { SolutionSource, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, upTo, visual } from './draw';

/*
 * Valid Parentheses (NeetCode 150 · Stack)
 * Two solutions:
 * - Remove pairs: keep deleting "()", "[]" and "{}" until none are left (O(n²))
 * - Stack:        push open brackets; a close bracket must match the top of the stack (O(n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: ['[]'], expected: true },
  { name: 'Example 2', args: ['([{}])'], expected: true },
  { name: 'Example 3', args: ['[(])'], expected: false },
  { name: 'Never closed', args: ['(('], expected: false },
];

// ════════════════════════════ Solution 1: Remove pairs ════════════════════════════
const removePairs: SolutionSource = {
  name: 'Remove pairs',
  approach:
    'A valid string always has a pair like "()", "[]" or "{}" with nothing inside. Delete such pairs again and again. ' +
    'A valid string ends up empty. If pairs run out and something is left, it is not valid.',
  complexity: { time: 'O(n²)', space: 'O(n)' },
  functionName: 'isValid',
  code: `function isValid(s) {
    while (s.includes('()') || s.includes('[]') || s.includes('{}')) {
        s = s.replace('()', '').replace('[]', '').replace('{}', '');
    }
    return s === '';
}`,
  python: {
    functionName: 'is_valid',
    approach:
      'A valid string always has a pair like "()", "[]" or "{}" with nothing inside. Delete such pairs again and again. ' +
      'In Python, replace deletes every match at once, not only the first. ' +
      'A valid string ends up empty. If pairs run out and something is left, it is not valid.',
    code: `def is_valid(s: str) -> bool:
    while "()" in s or "[]" in s or "{}" in s:
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""`,
    lines: [1, 2, 3, 5],
    watch: ['s', 'len(s)'],
    iterationColumns: ['s'],
  },
  watch: ['s', 's.length'],
  iterationColumns: ['s'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const a = array('s', s.split(''));
    let message: Visual['message'];
    // Color the pairs that the next replace() calls will delete.
    if (ctx.line === 3 || (ctx.line === 2 && ctx.kind === 'loop' && ctx.cond)) {
      for (const pair of ['()', '[]', '{}']) {
        const at = s.indexOf(pair);
        if (at >= 0) {
          mark(a, [
            [at, 'mismatch'],
            [at + 1, 'mismatch'],
          ]);
          lift(a, at, at + 1);
        }
      }
      message = { text: 'Delete the empty pairs', tone: 'info' };
    }
    if (ctx.line === 5) message = { text: s === '' ? 'Nothing left: valid' : `"${s}" is left: not valid`, tone: s === '' ? 'success' : 'danger' };
    return visual(ctx, [a], message);
  },
};

// ════════════════════════════ Solution 2: Stack ════════════════════════════
const stackSolution: SolutionSource = {
  name: 'Stack',
  approach:
    'Read the string left to right. Push every open bracket. A close bracket must close the most recent open bracket, ' +
    'which is the top of the stack. If the stack is empty or the top is the wrong type, the string is invalid. ' +
    'At the end, the stack must be empty, or some bracket was never closed.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'isValid',
  code: `function isValid(s) {
    const pairs = { ')': '(', ']': '[', '}': '{' };
    const stack = [];
    for (const c of s) {
        if (c in pairs) {
            if (stack.length === 0 || stack[stack.length - 1] !== pairs[c]) {
                return false;
            }
            stack.pop();
        } else {
            stack.push(c);
        }
    }
    return stack.length === 0;
}`,
  python: {
    functionName: 'is_valid',
    code: `def is_valid(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in s:
        if c in pairs:
            if not stack or stack[-1] != pairs[c]:
                return False
            stack.pop()
        else:
            stack.append(c)
    return not stack`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 14],
    watch: ['c', 'stack', 'stack[-1] if stack else None', 'pairs.get(c)'],
    iterationColumns: ['c', 'stack'],
  },
  watch: ['c', 'stack', 'stack[stack.length - 1]', 'pairs[c]'],
  iterationColumns: ['c', 'stack'],
  cases: CASES,
  visualize(ctx) {
    const s = ctx.vars.s as string;
    const a = array('s', s.split(''));
    const stack = ctx.vars.stack as string[] | undefined;
    const st = stack ? array('stack', stack, 'stack (top →)') : undefined;
    let message: Visual['message'];
    if (ctx.loop?.line === 4) {
      const i = ctx.loop.index;
      pointer(a, 'c', i, 'blue');
      mark(a, upTo(Math.min(i, s.length), 'done'));
      if (i < s.length) {
        mark(a, [[i, 'active']]);
        lift(a, i);
      }
    }
    if (st && stack!.length > 0 && ctx.line === 6 && ctx.kind === 'test') {
      const top = stack!.length - 1;
      mark(st, [[top, ctx.cond ? 'mismatch' : 'match']]);
      lift(st, top);
      message = ctx.cond
        ? { text: `"${ctx.vars.c}" does not close "${stack![top]}"`, tone: 'danger' }
        : { text: `"${ctx.vars.c}" closes "${stack![top]}"`, tone: 'success' };
    } else if (ctx.line === 6 && ctx.kind === 'test' && ctx.cond) {
      message = { text: `Nothing open for "${ctx.vars.c}" to close`, tone: 'danger' };
    }
    if (ctx.line === 14 && stack) message = stack.length === 0 ? { text: 'Stack is empty: valid', tone: 'success' } : { text: 'Some brackets were never closed', tone: 'danger' };
    return visual(ctx, [a, st], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const validParentheses = defineProblem({
  id: 'valid-parentheses',
  title: 'Valid Parentheses',
  difficulty: 'Easy',
  category: 'Stack',
  url: 'https://neetcode.io/problems/validate-parentheses',
  description:
    'You are given a string s consisting of the characters "(", ")", "{", "}", "[" and "]". Return true if s is valid. ' +
    'It is valid when every open bracket is closed by the same type of close bracket, open brackets are closed in the ' +
    'correct order, and every close bracket has a matching open bracket of the same type.',
  solutions: [removePairs, stackSolution],
});
