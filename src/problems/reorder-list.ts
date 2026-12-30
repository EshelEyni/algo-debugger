import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { objectId } from '../engine/tracer';
import { array, linkedList, mark, pointer, visual } from './draw';
import { list } from './linked';

/*
 * Reorder List (NeetCode 150 · Linked List)
 * The function changes the list in place and returns nothing. `output: 'head'` tells the app to check
 * the list at head after the call.
 *
 * Two solutions:
 * - Array of nodes:           put the nodes in an array, then link them from both ends (O(n) space)
 * - Split, reverse and merge: find the middle, reverse the second half, then weave the halves (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [list([2, 4, 6, 8])], expected: list([2, 8, 4, 6]) },
  { name: 'Example 2', args: [list([2, 4, 6, 8, 10])], expected: list([2, 10, 4, 8, 6]) },
  { name: 'Three nodes', args: [list([1, 2, 3])], expected: list([1, 3, 2]) },
];

// ════════════════════════════ Solution 1: Array of nodes ════════════════════════════
const arrayOfNodes: SolutionSource = {
  name: 'Array of nodes',
  approach:
    'Put every node in an array, so you can reach both ends. i starts at the front and j at the back. ' +
    'Link nodes[i] to nodes[j], move i forward, then link nodes[j] to nodes[i] and move j back. ' +
    'When i and j meet, that node is the new last node, so its next becomes null.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'reorderList',
  output: 'head',
  code: `function reorderList(head) {
    const nodes = [];
    let curr = head;
    while (curr !== null) {
        nodes.push(curr);
        curr = curr.next;
    }
    let i = 0;
    let j = nodes.length - 1;
    while (i < j) {
        nodes[i].next = nodes[j];
        i++;
        if (i >= j) {
            break;
        }
        nodes[j].next = nodes[i];
        j--;
    }
    nodes[i].next = null;
}`,
  python: {
    functionName: 'reorder_list',
    approach:
      'Put every node in an array, so you can reach both ends. i starts at the front and j at the back. ' +
      'Link nodes[i] to nodes[j], move i forward, then link nodes[j] to nodes[i] and move j back. ' +
      'When i and j meet, that node is the new last node, so its next becomes None.',
    code: `def reorder_list(head: ListNode | None) -> None:
    nodes = []
    curr = head
    while curr:
        nodes.append(curr)
        curr = curr.next
    i = 0
    j = len(nodes) - 1
    while i < j:
        nodes[i].next = nodes[j]
        i += 1
        if i >= j:
            break
        nodes[j].next = nodes[i]
        j -= 1
    nodes[i].next = None`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19],
    watch: ['nodes[i].val', 'nodes[j].val'],
    iterationColumns: ['i', 'j'],
  },
  watch: ['nodes[i]?.val', 'nodes[j]?.val'],
  iterationColumns: ['i', 'j'],
  cases: CASES,
  visualize(ctx) {
    const nodes = (ctx.vars.nodes as Value[] | undefined) ?? [];
    const l = linkedList('list-nodes', ctx.vars.head, 'head');
    l.point('curr', ctx.vars.curr, 'blue');
    const arr = {
      ...array('nodes-values', nodes.map((n) => (n as Record<string, Value>).val), 'nodes (array)'),
      ids: nodes.map((n, k) => objectId(n) ?? k),
    };
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    pointer(arr, 'i', i, 'blue');
    pointer(arr, 'j', j, 'orange');
    if (i !== undefined && j !== undefined) {
      l.point('i', nodes[i], 'blue');
      l.point('j', nodes[j], 'orange');
      mark(arr, nodes.map((_, k) => [k, k < i || k > j ? 'done' : 'active'] as [number, 'done' | 'active']));
    }
    let message: Visual['message'];
    if (ctx.line === 11) message = { text: 'Link the front node to the back node', tone: 'info' };
    if (ctx.line === 16) message = { text: 'Link the back node to the next front node', tone: 'info' };
    if (ctx.line === 19) message = { text: 'i and j met: this node is the new end', tone: 'info' };
    if (l.a.cycleTo !== undefined) message = { text: 'For now the list loops back. The last step cuts the loop.', tone: 'warning', now: true };
    return visual(ctx, [l.a, arr], message);
  },
};

// ════════════════════════════ Solution 2: Split, reverse and merge ════════════════════════════
const splitReverseMerge: SolutionSource = {
  name: 'Split, reverse and merge',
  approach:
    'The answer takes nodes from the front and the back in turn. So: (1) find the middle with a slow and a fast pointer; ' +
    '(2) cut the list there and reverse the second half; (3) weave the halves together: one node from the first half, ' +
    'one from the reversed second half, and so on.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'reorderList',
  output: 'head',
  code: `function reorderList(head) {
    let slow = head;
    let fast = head.next;
    while (fast !== null && fast.next !== null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    let second = slow.next;
    slow.next = null;
    let prev = null;
    while (second !== null) {
        const next = second.next;
        second.next = prev;
        prev = second;
        second = next;
    }
    let first = head;
    second = prev;
    while (second !== null) {
        const tmp1 = first.next;
        const tmp2 = second.next;
        first.next = second;
        second.next = tmp1;
        first = tmp1;
        second = tmp2;
    }
}`,
  python: {
    functionName: 'reorder_list',
    code: `def reorder_list(head: ListNode | None) -> None:
    slow = head
    fast = head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    second = slow.next
    slow.next = None
    prev = None
    while second:
        nxt = second.next
        second.next = prev
        prev = second
        second = nxt
    first = head
    second = prev
    while second:
        tmp1 = first.next
        tmp2 = second.next
        first.next = second
        second.next = tmp1
        first = tmp1
        second = tmp2`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25],
    vars: { nxt: 'next' },
    watch: [
      'slow.val',
      'fast.val if fast else None',
      'first.val if first else None',
      'second.val if second else None',
    ],
    iterationColumns: ['slow.val', 'second.val if second else None'],
  },
  watch: ['slow?.val', 'fast?.val', 'first?.val', 'second?.val'],
  iterationColumns: ['slow?.val', 'second?.val'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const line = ctx.line;
    let message: Visual['message'];
    // Phase 1: find the middle.
    if (line <= 8) {
      const l = linkedList('list-nodes', v.head, 'head');
      l.point('slow', v.slow, 'blue');
      l.point('fast', v.fast, 'orange');
      l.point('second', v.second, 'pink');
      if (line === 8) message = { text: 'slow is the middle. The second half starts after it.', tone: 'info' };
      return visual(ctx, [l.a], message);
    }
    // Phase 2: cut, then reverse the second half.
    if (line <= 18) {
      const first = linkedList('list-nodes', v.head, 'first half (head)');
      if (line === 9) {
        const rest = linkedList('second-half', v.second, 'second half');
        first.point('slow', v.slow, 'blue');
        rest.point('second', v.second, 'orange');
        return visual(ctx, [first.a, rest.a], { text: 'Cut the list after slow', tone: 'info' });
      }
      const flipped = line === 13;
      const moving = line === 13 || line === 14;
      const done = linkedList('reversed-half', flipped ? v.second : v.prev, 'second half, reversed (prev)');
      const rest = linkedList('second-half', line === 18 ? null : moving ? v.next : v.second, 'second half, not reversed yet');
      for (const l of [done, rest]) {
        l.point('prev', v.prev, 'purple');
        l.point('second', v.second, 'orange');
        if (line >= 12 && line <= 15) l.point('next', v.next, 'pink');
      }
      if (line === 17) message = { text: 'Now weave: first half, then reversed second half, in turn', tone: 'info' };
      return visual(ctx, [first.a, done.a, rest.a], message);
    }
    // Phase 3: weave the two halves.
    const merged = linkedList('list-nodes', v.head, 'head');
    const rest = linkedList('reversed-half', v.second, 'second half left to weave in');
    for (const l of [merged, rest]) {
      l.point('first', v.first, 'blue');
      l.point('second', v.second, 'orange');
      if (line >= 20 && line <= 25) l.point('tmp1', v.tmp1, 'green');
      if (line >= 21 && line <= 25) l.point('tmp2', v.tmp2, 'pink');
    }
    if (line === 22) message = { text: 'Put second right after first', tone: 'info' };
    return visual(ctx, [merged.a, rest.a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const reorderList = defineProblem({
  id: 'reorder-list',
  title: 'Reorder List',
  difficulty: 'Medium',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/reorder-linked-list',
  description:
    'You are given the head of a singly linked list: [0, 1, 2, ..., n - 1]. Reorder the nodes to be: [0, n - 1, 1, n - 2, 2, n - 3, ...]. ' +
    'You may not change the values in the nodes, only the next pointers. Change the list in place; return nothing.',
  solutions: [arrayOfNodes, splitReverseMerge],
});
