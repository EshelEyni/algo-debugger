import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { objectId } from '../engine/tracer';
import { array, linkedList, mark, visual } from './draw';
import { list } from './linked';

/*
 * Reverse Linked List (NeetCode 150 · Linked List)
 * Two solutions:
 * - Array of nodes: put the nodes in an array, then point each node at the one before it (O(n) extra space)
 * - Iterative:      walk once with prev and curr, and flip each next pointer (O(1) extra space)
 *
 * Lists are drawn as cells with arrows. A node keeps its id in every step, so you can follow it.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [list([0, 1, 2, 3])], expected: list([3, 2, 1, 0]) },
  { name: 'Example 2', args: [list([])], expected: list([]) },
];

// ════════════════════════════ Solution 1: Array of nodes ════════════════════════════
const arrayOfNodes: SolutionSource = {
  name: 'Array of nodes',
  approach:
    'Walk the list and put every node in an array. Now node i can find node i - 1 directly. ' +
    'Point each node at the one before it, make the old first node point to null, and return the old last node.',
  complexity: { time: 'O(n)', space: 'O(n) for the array' },
  functionName: 'reverseList',
  code: `function reverseList(head) {
    const nodes = [];
    let curr = head;
    while (curr !== null) {
        nodes.push(curr);
        curr = curr.next;
    }
    for (let i = nodes.length - 1; i > 0; i--) {
        nodes[i].next = nodes[i - 1];
    }
    if (nodes.length === 0) {
        return null;
    }
    nodes[0].next = null;
    return nodes[nodes.length - 1];
}`,
  python: {
    functionName: 'reverse_list',
    approach:
      'Walk the list and put every node in an array. Now node i can find node i - 1 directly. ' +
      'Point each node at the one before it, make the old first node point to None, and return the old last node, nodes[-1].',
    code: `def reverse_list(head: ListNode | None) -> ListNode | None:
    nodes = []
    curr = head
    while curr:
        nodes.append(curr)
        curr = curr.next
    for i in range(len(nodes) - 1, 0, -1):
        nodes[i].next = nodes[i - 1]
    if not nodes:
        return None
    nodes[0].next = None
    return nodes[-1]`,
    lines: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 14, 15],
    watch: ['curr.val if curr else None', 'len(nodes)', 'nodes[i].val'],
    iterationColumns: ['len(nodes)', 'i'],
  },
  watch: ['curr?.val', 'nodes.length', 'nodes[i]?.val'],
  iterationColumns: ['nodes.length', 'i'],
  cases: CASES,
  visualize(ctx) {
    const nodes = (ctx.vars.nodes as Value[] | undefined) ?? [];
    const relinking = ctx.line >= 8;
    // Before relinking, follow head. While relinking, follow the new chain from the last node.
    const start = relinking && nodes.length > 0 ? nodes[nodes.length - 1] : ctx.vars.head;
    const l = linkedList('chain', start, relinking ? 'chain from the last node' : 'head');
    l.point('curr', ctx.vars.curr, 'blue');
    const arr = { ...array('nodes-values', nodes.map((n) => (n as Record<string, Value>).val), 'nodes (array)'), ids: nodes.map((n, k) => objectId(n) ?? k) };
    const i = ctx.vars.i as number | undefined;
    let message: Visual['message'];
    if (i !== undefined && ctx.loop?.line === 8 && i > 0 && i < nodes.length) {
      mark(arr, [
        [i, 'active'],
        [i - 1, 'compare'],
      ]);
      if (ctx.line === 9) message = { text: `Point node ${(nodes[i] as Record<string, Value>).val} at node ${(nodes[i - 1] as Record<string, Value>).val}`, tone: 'info' };
    }
    if (l.a.cycleTo !== undefined) message = { text: 'For now the first two nodes point at each other. The last step fixes it.', tone: 'warning', now: true };
    return visual(ctx, [l.a, arr], message);
  },
};

// ════════════════════════════ Solution 2: Iterative ════════════════════════════
const iterative: SolutionSource = {
  name: 'Iterative',
  approach:
    'prev is the part already reversed, and curr is the rest. Each step saves curr.next, points curr back at prev, ' +
    'then moves prev and curr one node forward. When curr is null, prev is the new head.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'reverseList',
  code: `function reverseList(head) {
    let prev = null;
    let curr = head;
    while (curr !== null) {
        const next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`,
  python: {
    functionName: 'reverse_list',
    approach:
      'prev is the part already reversed, and curr is the rest. Each step saves curr.next in nxt (next is a built-in function in Python), ' +
      'points curr back at prev, then moves prev and curr one node forward. When curr is None, prev is the new head.',
    code: `def reverse_list(head: ListNode | None) -> ListNode | None:
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 10],
    vars: { nxt: 'next' },
    watch: ['prev.val if prev else None', 'curr.val if curr else None', 'nxt.val if nxt else None'],
    iterationColumns: ['prev.val if prev else None', 'curr.val if curr else None'],
  },
  watch: ['prev?.val', 'curr?.val', 'next?.val'],
  iterationColumns: ['prev?.val', 'curr?.val'],
  cases: CASES,
  visualize(ctx) {
    // Two lists: the reversed part and the rest. After line 6 runs, curr already belongs to the
    // reversed part, and the rest starts at next.
    const flipped = ctx.line === 6;
    const moving = ctx.line === 6 || ctx.line === 7;
    const done = linkedList('reversed', flipped ? ctx.vars.curr : ctx.vars.prev, 'reversed part');
    const rest = linkedList('rest', moving ? ctx.vars.next : ctx.vars.curr, 'rest');
    for (const l of [done, rest]) {
      l.point('prev', ctx.vars.prev, 'purple');
      l.point('curr', ctx.vars.curr, 'blue');
      if (ctx.line >= 5 && ctx.line <= 8) l.point('next', ctx.vars.next, 'orange');
    }
    let message: Visual['message'];
    if (ctx.line === 6) message = { text: 'Save next, then point curr back at prev', tone: 'info' };
    return visual(ctx, [done.a, rest.a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const reverseLinkedList = defineProblem({
  id: 'reverse-linked-list',
  title: 'Reverse Linked List',
  difficulty: 'Easy',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/reverse-a-linked-list',
  description: 'Given the beginning of a singly linked list head, reverse the list, and return the new beginning of the list.',
  solutions: [arrayOfNodes, iterative],
});
