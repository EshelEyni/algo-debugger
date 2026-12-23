import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { linkedList, visual } from './draw';
import { LIST_NODE, list } from './linked';

/*
 * Remove Nth Node From End of List (NeetCode 150 · Linked List)
 * Two solutions:
 * - Count the length: one pass to count, a second pass to stop before the node (two passes)
 * - Two pointers:     keep right n nodes ahead of left; when right falls off the end, left is just before the node (one pass)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [list([1, 2, 3, 4]), 2], expected: list([1, 2, 4]) },
  { name: 'Example 2', args: [list([5]), 1], expected: list([]) },
  { name: 'Example 3', args: [list([1, 2]), 2], expected: list([2]) },
];

const valOf = (node: Value) => (node as Record<string, Value> | null)?.val;

// ════════════════════════════ Solution 1: Count the length ════════════════════════════
const countLength: SolutionSource = {
  name: 'Count the length',
  approach:
    'The nth node from the end is node length - n from the front (0-based). Walk once to count the nodes. ' +
    'If that index is 0, the head goes: return head.next. Otherwise walk to the node just before it and skip over the node.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'removeNthFromEnd',
  code: `function removeNthFromEnd(head, n) {
    let length = 0;
    let curr = head;
    while (curr !== null) {
        length++;
        curr = curr.next;
    }
    const removeIndex = length - n;
    if (removeIndex === 0) {
        return head.next;
    }
    curr = head;
    for (let i = 0; i < removeIndex - 1; i++) {
        curr = curr.next;
    }
    curr.next = curr.next.next;
    return head;
}`,
  python: {
    functionName: 'remove_nth_from_end',
    code: `def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    length = 0
    curr = head
    while curr:
        length += 1
        curr = curr.next
    remove_index = length - n
    if remove_index == 0:
        return head.next
    curr = head
    for _ in range(remove_index - 1):
        curr = curr.next
    curr.next = curr.next.next
    return head`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16, 17],
    vars: { remove_index: 'removeIndex' },
    watch: ['length', 'curr.val if curr else None', 'remove_index'],
    iterationColumns: ['length', 'curr.val if curr else None'],
  },
  watch: ['length', 'curr?.val', 'removeIndex'],
  iterationColumns: ['length', 'curr?.val'],
  cases: CASES,
  visualize(ctx) {
    const l = linkedList('list-nodes', ctx.vars.head, 'head');
    l.point('curr', ctx.vars.curr, 'blue');
    const removeIndex = ctx.vars.removeIndex as number | undefined;
    let message: Visual['message'];
    if (removeIndex !== undefined && ctx.line < 16) {
      if (removeIndex >= 0 && removeIndex < l.nodes.length) l.paint(l.nodes[removeIndex], 'mismatch');
      if (ctx.line === 9) message = { text: `Remove node ${removeIndex} from the front`, tone: 'info' };
    }
    if (ctx.line === 16) {
      l.paint((ctx.vars.curr as Record<string, Value>).next, 'mismatch');
      message = { text: `Skip node ${valOf((ctx.vars.curr as Record<string, Value>).next)}`, tone: 'warning' };
    }
    return visual(ctx, [l.a], message);
  },
};

// ════════════════════════════ Solution 2: Two pointers ════════════════════════════
const twoPointers: SolutionSource = {
  name: 'Two pointers',
  approach:
    'Put a dummy node before head, so removing the head works like removing any other node. ' +
    'Move right n nodes ahead. Then move left (from dummy) and right together until right is null. ' +
    'Now left is n + 1 nodes from the end: the node to remove is left.next.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'removeNthFromEnd',
  code:
    `function removeNthFromEnd(head, n) {
    const dummy = new ListNode(0, head);
    let left = dummy;
    let right = head;
    for (let i = 0; i < n; i++) {
        right = right.next;
    }
    while (right !== null) {
        left = left.next;
        right = right.next;
    }
    left.next = left.next.next;
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'remove_nth_from_end',
    approach:
      'Put a dummy node before head, so removing the head works like removing any other node. ' +
      'Move right n nodes ahead. Then move left (from dummy) and right together until right is None. ' +
      'Now left is n + 1 nodes from the end: the node to remove is left.next.',
    code: `def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)
    left = dummy
    right = head
    for _ in range(n):
        right = right.next
    while right:
        left = left.next
        right = right.next
    left.next = left.next.next
    return dummy.next`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13],
    watch: ['left.val', 'right.val if right else None'],
    iterationColumns: ['left.val', 'right.val if right else None'],
  },
  watch: ['left?.val', 'right?.val'],
  iterationColumns: ['left?.val', 'right?.val'],
  cases: CASES,
  visualize(ctx) {
    const l = linkedList('list-nodes', ctx.vars.dummy ?? ctx.vars.head, ctx.vars.dummy ? 'dummy → head' : 'head');
    if (ctx.vars.dummy) l.paint(ctx.vars.dummy, 'dim');
    l.point('left', ctx.vars.left, 'blue');
    l.point('right', ctx.vars.right, 'orange');
    let message: Visual['message'];
    if (ctx.line === 8 && ctx.kind === 'loop' && ctx.loop?.index === 0) message = { text: `right is ${ctx.vars.n} nodes ahead of left`, tone: 'info' };
    if (ctx.line === 12) {
      l.paint((ctx.vars.left as Record<string, Value>).next, 'mismatch');
      message = { text: 'right is past the end, so left.next is the nth node from the end: skip it', tone: 'warning' };
    }
    return visual(ctx, [l.a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const removeNthNodeFromEndOfList = defineProblem({
  id: 'remove-nth-node-from-end-of-list',
  title: 'Remove Nth Node From End of List',
  difficulty: 'Medium',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/remove-node-from-end-of-linked-list',
  description:
    'You are given the beginning of a linked list head, and an integer n. Remove the nth node from the end of the list ' +
    'and return the beginning of the list.',
  solutions: [countLength, twoPointers],
});
