import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { objectId } from '../engine/tracer';
import { linkedList, visual } from './draw';
import { list } from './linked';

/*
 * Linked List Cycle (NeetCode 150 · Linked List)
 * Two solutions:
 * - Hash set:        remember every node you visit; seeing one again means a cycle (O(n) space)
 * - Fast and slow:   Floyd's tortoise and hare; in a cycle the fast pointer catches the slow one (O(1) space)
 *
 * The cycle is drawn as "↺ i" after the last node: the last node points back to node i.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [list([1, 2, 3, 4], 1)], expected: true },
  { name: 'Example 2', args: [list([1, 2])], expected: false },
  { name: 'Cycle to head', args: [list([3, 2, 0, -4, 5], 0)], expected: true },
];

// ════════════════════════════ Solution 1: Hash set ════════════════════════════
const hashSet: SolutionSource = {
  name: 'Hash set',
  approach:
    'Walk the list and put each node (the node itself, not its value) in a set. ' +
    'If you reach a node that is already in the set, the list loops back: return true. If you reach null, there is no cycle.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'hasCycle',
  code: `function hasCycle(head) {
    const seen = new Set();
    let curr = head;
    while (curr !== null) {
        if (seen.has(curr)) {
            return true;
        }
        seen.add(curr);
        curr = curr.next;
    }
    return false;
}`,
  python: {
    functionName: 'has_cycle',
    approach:
      'Walk the list and put each node (the node itself, not its value) in a set. ' +
      'If you reach a node that is already in the set, the list loops back: return True. If you reach None, there is no cycle. ' +
      'Python hashes a node by identity, so two nodes with the same value are still different.',
    code: `def has_cycle(head: ListNode | None) -> bool:
    seen = set()
    curr = head
    while curr:
        if curr in seen:
            return True
        seen.add(curr)
        curr = curr.next
    return False`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11],
    watch: ['curr.val if curr else None', 'len(seen)'],
    iterationColumns: ['curr.val if curr else None', 'len(seen)'],
  },
  watch: ['curr?.val', 'seen.size'],
  iterationColumns: ['curr?.val', 'seen.size'],
  cases: CASES,
  visualize(ctx) {
    const l = linkedList('list-nodes', ctx.vars.head, 'head');
    const seen = ctx.vars.seen as Set<Value> | undefined;
    const seenIds = new Set([...(seen ?? [])].map(objectId));
    for (const n of l.nodes) if (seenIds.has(objectId(n))) l.paint(n, 'done');
    l.point('curr', ctx.vars.curr, 'blue');
    let message: Visual['message'];
    if (ctx.line === 5 && ctx.kind === 'test') {
      l.paint(ctx.vars.curr, ctx.cond ? 'match' : 'active');
      message = ctx.cond
        ? { text: `Node ${(ctx.vars.curr as Record<string, Value>).val} is already in seen: a cycle`, tone: 'success' }
        : { text: 'Not seen yet: add it to seen', tone: 'info' };
    }
    return visual(ctx, [l.a], message);
  },
};

// ════════════════════════════ Solution 2: Fast and slow ════════════════════════════
const fastSlow: SolutionSource = {
  name: 'Fast and slow',
  approach:
    'slow moves one node per step, and fast moves two. With no cycle, fast reaches null and the answer is false. ' +
    'With a cycle, both pointers end up going around it. Each step fast gets one node closer to slow, so it lands on slow: return true.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'hasCycle',
  code: `function hasCycle(head) {
    let slow = head;
    let fast = head;
    while (fast !== null && fast.next !== null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) {
            return true;
        }
    }
    return false;
}`,
  python: {
    functionName: 'has_cycle',
    approach:
      'slow moves one node per step, and fast moves two. With no cycle, fast reaches None and the answer is False. ' +
      'With a cycle, both pointers end up going around it. Each step fast gets one node closer to slow, so it lands on slow: return True. ' +
      'Use "is" here: it asks if both names mean the same node.',
    code: `def has_cycle(head: ListNode | None) -> bool:
    slow = head
    fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 11],
    watch: ['slow.val if slow else None', 'fast.val if fast else None'],
    iterationColumns: ['slow.val if slow else None', 'fast.val if fast else None'],
  },
  watch: ['slow?.val', 'fast?.val'],
  iterationColumns: ['slow?.val', 'fast?.val'],
  cases: CASES,
  visualize(ctx) {
    const l = linkedList('list-nodes', ctx.vars.head, 'head');
    l.point('slow', ctx.vars.slow, 'blue');
    l.point('fast', ctx.vars.fast, 'orange');
    let message: Visual['message'];
    if (ctx.line === 7 && ctx.kind === 'test' && ctx.cond) {
      l.paint(ctx.vars.slow, 'match');
      message = { text: 'fast caught up with slow: there is a cycle', tone: 'success' };
    }
    if (ctx.line === 4 && ctx.kind === 'loop' && !ctx.cond) message = { text: 'fast reached the end: no cycle', tone: 'info' };
    return visual(ctx, [l.a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const linkedListCycle = defineProblem({
  id: 'linked-list-cycle',
  title: 'Linked List Cycle',
  difficulty: 'Easy',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/linked-list-cycle-detection',
  description:
    'Given the beginning of a linked list head, return true if there is a cycle in the linked list. Otherwise, return false. ' +
    'There is a cycle if at least one node can be reached again by following the next pointer.',
  solutions: [hashSet, fastSlow],
});
