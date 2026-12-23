import type { ArrayVisual, SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { listNodes } from '../engine/format';
import { array, linkedList, lift, mark, pointer, range, visual } from './draw';
import { LIST_NODE, list } from './linked';

/*
 * Add Two Numbers (NeetCode 150 · Linked List)
 * Each list holds a number's digits in reverse order: 3 → 2 → 1 is 123. The ones digit comes first,
 * which is the order you add in by hand.
 *
 * Two solutions:
 * - Digit arrays: copy the digits into arrays, add them with a carry, then build the answer list
 * - One pass:     add digit by digit while walking both lists, and build the answer as you go
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [list([1, 2, 3]), list([4, 5, 6])], expected: list([5, 7, 9]) },
  { name: 'Example 2', args: [list([9]), list([9])], expected: list([8, 1]) },
  { name: 'Carries', args: [list([2, 4, 9]), list([5, 6, 4, 9])], expected: list([7, 0, 4, 0, 1]) },
];

/** The answer list from dummy, with dummy dimmed and a tail pointer. */
function answerList(ctx: StepContext) {
  if (!ctx.vars.dummy) return undefined;
  const m = linkedList('answer', ctx.vars.dummy, 'answer (from dummy)');
  m.paint(ctx.vars.dummy, 'dim');
  m.point('tail', ctx.vars.tail, 'purple');
  return m.a;
}

// ════════════════════════════ Solution 1: Digit arrays ════════════════════════════
const digitArrays: SolutionSource = {
  name: 'Digit arrays',
  approach:
    'Copy the digits of each list into an array. Add them index by index, like adding by hand: ' +
    'sum = a[i] + b[i] + carry, write down sum % 10, and carry floor(sum / 10). Keep going while there is a carry. ' +
    'Then build a list from the result digits.',
  complexity: { time: 'O(m + n)', space: 'O(m + n) for the arrays' },
  functionName: 'addTwoNumbers',
  code:
    `function addTwoNumbers(l1, l2) {
    const a = [];
    const b = [];
    for (let n = l1; n !== null; n = n.next) {
        a.push(n.val);
    }
    for (let n = l2; n !== null; n = n.next) {
        b.push(n.val);
    }
    const digits = [];
    let carry = 0;
    for (let i = 0; i < Math.max(a.length, b.length) || carry > 0; i++) {
        const sum = (a[i] ?? 0) + (b[i] ?? 0) + carry;
        digits.push(sum % 10);
        carry = Math.floor(sum / 10);
    }
    const dummy = new ListNode();
    let tail = dummy;
    for (const d of digits) {
        tail.next = new ListNode(d);
        tail = tail.next;
    }
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'add_two_numbers',
    approach:
      'Copy the digits of each list into an array. Add them index by index, like adding by hand: ' +
      'total = x + y + carry, write down total % 10, and carry total // 10. ' +
      'zip_longest pairs the digits and fills the shorter list with 0. A carry left at the end is one more digit. ' +
      'Then build a list from the result digits.',
    code: `from itertools import zip_longest


def add_two_numbers(l1: ListNode | None, l2: ListNode | None) -> ListNode | None:
    a = []
    b = []
    n = l1
    while n:
        a.append(n.val)
        n = n.next
    n = l2
    while n:
        b.append(n.val)
        n = n.next
    digits = []
    carry = 0
    for i, (x, y) in enumerate(zip_longest(a, b, fillvalue=0)):
        total = x + y + carry
        digits.append(total % 10)
        carry = total // 10
    if carry:
        digits.append(carry)
    dummy = ListNode()
    tail = dummy
    for d in digits:
        tail.next = ListNode(d)
        tail = tail.next
    return dummy.next`,
    lines: [0, 0, 0, 1, 2, 3, 4, 4, 5, 4, 7, 7, 8, 7, 10, 11, 12, 13, 14, 15, 17, 17, 17, 18, 19, 20, 21, 23],
    vars: { total: 'sum' },
    watch: ['x', 'y', 'carry', 'total'],
    iterationColumns: ['a', 'b', 'digits', 'carry'],
  },
  watch: ['a[i]', 'b[i]', 'carry', 'sum'],
  iterationColumns: ['a', 'b', 'digits', 'carry'],
  cases: CASES,
  visualize(ctx) {
    if (ctx.line <= 9) {
      const l1 = linkedList('l1-digits', ctx.vars.l1, 'l1');
      const l2 = linkedList('l2-digits', ctx.vars.l2, 'l2');
      if (ctx.loop?.line === 4) l1.point('n', ctx.vars.n, 'blue');
      if (ctx.loop?.line === 7) l2.point('n', ctx.vars.n, 'blue');
      const a = ctx.vars.a ? array('a-digits', ctx.vars.a as Value[], 'a') : undefined;
      const b = ctx.vars.b ? array('b-digits', ctx.vars.b as Value[], 'b') : undefined;
      return visual(ctx, [l1.a, l2.a, a, b]);
    }
    const i = ctx.vars.i as number | undefined;
    const arrays: (ArrayVisual | undefined)[] = [];
    for (const name of ['a', 'b'] as const) {
      const x = array(`${name}-digits`, ctx.vars[name] as Value[], name);
      // Past the end of a shorter array, its digit counts as 0, so hide the pointer there.
      if (i !== undefined && i <= x.values.length) {
        pointer(x, 'i', i, 'blue');
        mark(x, range(0, i, 'done'));
        lift(x, i);
      }
      arrays.push(x);
    }
    const digits = ctx.vars.digits as Value[] | undefined;
    if (digits) arrays.push(array('digits-array', digits, 'digits'));
    arrays.push(answerList(ctx));
    let message: Visual['message'];
    if (ctx.line === 14) {
      const sum = ctx.vars.sum as number;
      message = { text: `sum ${sum}: write ${sum % 10}, carry ${Math.floor(sum / 10)}`, tone: 'info' };
    }
    return visual(ctx, arrays, message);
  },
};

// ════════════════════════════ Solution 2: One pass ════════════════════════════
const onePass: SolutionSource = {
  name: 'One pass',
  approach:
    'Walk both lists at once. A list that ran out counts as digit 0. sum = v1 + v2 + carry. ' +
    'Add a node with sum % 10 to the answer, and keep floor(sum / 10) as the carry. ' +
    'Keep going while either list has digits or the carry is not 0.',
  complexity: { time: 'O(max(m, n))', space: 'O(1) besides the answer' },
  functionName: 'addTwoNumbers',
  code:
    `function addTwoNumbers(l1, l2) {
    const dummy = new ListNode();
    let tail = dummy;
    let carry = 0;
    while (l1 !== null || l2 !== null || carry > 0) {
        const v1 = l1 !== null ? l1.val : 0;
        const v2 = l2 !== null ? l2.val : 0;
        const sum = v1 + v2 + carry;
        carry = Math.floor(sum / 10);
        tail.next = new ListNode(sum % 10);
        tail = tail.next;
        l1 = l1 !== null ? l1.next : null;
        l2 = l2 !== null ? l2.next : null;
    }
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'add_two_numbers',
    approach:
      'Walk both lists at once. A list that ran out counts as digit 0. total = v1 + v2 + carry. ' +
      'Add a node with total % 10 to the answer, and keep total // 10 as the carry. ' +
      'Keep going while either list has digits or the carry is not 0. ' +
      'None and 0 are both false in Python, so "while l1 or l2 or carry" says exactly that.',
    code: `def add_two_numbers(l1: ListNode | None, l2: ListNode | None) -> ListNode | None:
    dummy = ListNode()
    tail = dummy
    carry = 0
    while l1 or l2 or carry:
        v1 = l1.val if l1 else 0
        v2 = l2.val if l2 else 0
        total = v1 + v2 + carry
        carry = total // 10
        tail.next = ListNode(total % 10)
        tail = tail.next
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None
    return dummy.next`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15],
    vars: { total: 'sum' },
    watch: ['v1', 'v2', 'carry', 'total'],
    iterationColumns: ['v1', 'v2', 'total', 'carry'],
  },
  watch: ['v1', 'v2', 'carry', 'sum'],
  iterationColumns: ['v1', 'v2', 'sum', 'carry'],
  cases: CASES,
  visualize(ctx) {
    // l1 and l2 move forward, so draw the input lists and point at the node l1 (or l2) is on now.
    const arrays: (ArrayVisual | undefined)[] = [];
    for (const name of ['l1', 'l2'] as const) {
      const full = linkedList(`${name}-digits`, ctx.input[name], name);
      const left = listNodes(ctx.vars[name]).nodes.length;
      const k = full.nodes.length - left;
      pointer(full.a, name, k, name === 'l1' ? 'blue' : 'orange');
      mark(full.a, range(0, k, 'done'));
      if (ctx.line >= 6 && ctx.line <= 12) lift(full.a, k);
      arrays.push(full.a);
    }
    arrays.push(answerList(ctx));
    let message: Visual['message'];
    if (ctx.line === 9) {
      const sum = ctx.vars.sum as number;
      message = { text: `${ctx.vars.v1} + ${ctx.vars.v2} + carry ${ctx.vars.carry} = ${sum}: write ${sum % 10}, carry ${Math.floor(sum / 10)}`, tone: 'info' };
    }
    return visual(ctx, arrays, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const addTwoNumbers = defineProblem({
  id: 'add-two-numbers',
  title: 'Add Two Numbers',
  difficulty: 'Medium',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/add-two-numbers',
  description:
    'You are given two non-empty linked lists, l1 and l2, where each represents a non-negative integer. ' +
    'The digits are stored in reverse order: each node has one digit, and the ones digit comes first. ' +
    'Return the sum of the two numbers as a linked list, in the same reverse order.',
  solutions: [digitArrays, onePass],
});
