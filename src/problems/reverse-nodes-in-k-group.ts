import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { objectId } from '../engine/tracer';
import { array, lift, linkedList, mark, pointer, range, visual } from './draw';
import { LIST_NODE, list } from './linked';

/*
 * Reverse Nodes in k-Group (NeetCode 150 · Linked List)
 * Two solutions:
 * - Array of nodes: reverse each full group of k inside an array, then relink the nodes in array order (O(n) space)
 * - In place:       find each group's kth node, reverse the group's next pointers, and connect it back (O(1) space)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [list([1, 2, 3, 4, 5, 6]), 3], expected: list([3, 2, 1, 6, 5, 4]) },
  { name: 'Example 2', args: [list([1, 2, 3, 4, 5]), 3], expected: list([3, 2, 1, 4, 5]) },
  { name: 'Pairs', args: [list([1, 2, 3, 4, 5]), 2], expected: list([2, 1, 4, 3, 5]) },
];

// ════════════════════════════ Solution 1: Array of nodes ════════════════════════════
const arrayOfNodes: SolutionSource = {
  name: 'Array of nodes',
  approach:
    'Put the nodes in an array. For each full group of k (start, start + k, …), reverse that part of the array with two pointers. ' +
    'A last group shorter than k stays as it is. Then link the nodes in array order and end the list with null.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'reverseKGroup',
  code: `function reverseKGroup(head, k) {
    const nodes = [];
    for (let curr = head; curr !== null; curr = curr.next) {
        nodes.push(curr);
    }
    for (let start = 0; start + k <= nodes.length; start += k) {
        let l = start;
        let r = start + k - 1;
        while (l < r) {
            const tmp = nodes[l];
            nodes[l] = nodes[r];
            nodes[r] = tmp;
            l++;
            r--;
        }
    }
    for (let i = 0; i < nodes.length - 1; i++) {
        nodes[i].next = nodes[i + 1];
    }
    nodes[nodes.length - 1].next = null;
    return nodes[0];
}`,
  python: {
    functionName: 'reverse_k_group',
    approach:
      'Put the nodes in an array. For each full group of k (start, start + k, …), reverse that part of the array with two pointers. ' +
      'Python swaps two items in one line, without a temporary variable. ' +
      'A last group shorter than k stays as it is. Then link the nodes in array order and end the list with None.',
    code: `def reverse_k_group(head: ListNode | None, k: int) -> ListNode | None:
    nodes = []
    curr = head
    while curr:
        nodes.append(curr)
        curr = curr.next
    for start in range(0, len(nodes) - k + 1, k):
        left = start
        right = start + k - 1
        while left < right:
            nodes[left], nodes[right] = nodes[right], nodes[left]
            left += 1
            right -= 1
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    nodes[-1].next = None
    return nodes[0]`,
    lines: [1, 2, 3, 3, 4, 3, 6, 7, 8, 9, 10, 13, 14, 17, 18, 20, 21],
    vars: { left: 'l', right: 'r' },
    watch: ['start', 'nodes[left].val', 'nodes[right].val'],
    iterationColumns: ['start', 'i'],
  },
  watch: ['start', 'nodes[l]?.val', 'nodes[r]?.val'],
  iterationColumns: ['start', 'i'],
  cases: CASES,
  visualize(ctx) {
    const nodes = (ctx.vars.nodes as Value[] | undefined) ?? [];
    const k = ctx.vars.k as number;
    const relinking = ctx.line >= 17;
    const lst = linkedList('chain', relinking && nodes.length ? nodes[0] : ctx.vars.head, relinking ? 'chain from nodes[0]' : 'head');
    lst.point('curr', ctx.vars.curr, 'blue');
    // Cell ids are node ids, so swapped nodes slide to their new places. In the middle of a swap one
    // node is in two cells for a step; the second cell gets its own id.
    const seen = new Set<string>();
    const ids = nodes.map((n, j) => {
      const id = String(objectId(n) ?? j);
      if (!seen.has(id)) {
        seen.add(id);
        return id;
      }
      return `${id}-dup`;
    });
    const arr = { ...array('nodes-values', nodes.map((n) => (n as Record<string, Value>).val), 'nodes (array)'), ids };
    const start = ctx.vars.start as number | undefined;
    const l = ctx.vars.l as number | undefined;
    const r = ctx.vars.r as number | undefined;
    let message: Visual['message'];
    if (start !== undefined && start + k <= nodes.length) {
      mark(arr, [...range(0, start, 'done'), ...range(start, start + k, 'active')]);
      if (l !== undefined && r !== undefined && l < r) {
        pointer(arr, 'l', l, 'blue');
        pointer(arr, 'r', r, 'orange');
        lift(arr, l, r);
      }
    } else if (start !== undefined && ctx.loop?.line === 6) {
      mark(arr, range(0, start, 'done'));
      message = { text: `Fewer than ${k} nodes left: they stay as they are`, tone: 'info' };
    }
    const i = ctx.vars.i as number | undefined;
    if (i !== undefined) pointer(arr, 'i', i, 'blue');
    if (lst.a.cycleTo !== undefined) message = { text: 'For now the list loops back. Relinking fixes it.', tone: 'warning', now: true };
    return visual(ctx, [lst.a, arr], message);
  },
};

// ════════════════════════════ Solution 2: In place ════════════════════════════
const inPlace: SolutionSource = {
  name: 'In place',
  approach:
    'groupPrev is the node just before the next group (a dummy at first). Walk k nodes from it to find kth. If there are fewer than k, stop. ' +
    'Reverse the group like Reverse Linked List, but start prev at groupNext (the node after the group), so the group\'s new end links to the rest. ' +
    'Then point groupPrev at kth (the group\'s new first node), and move groupPrev to the group\'s old first node, which is now its last.',
  complexity: { time: 'O(n)', space: 'O(1)' },
  functionName: 'reverseKGroup',
  code:
    `function reverseKGroup(head, k) {
    const dummy = new ListNode(0, head);
    let groupPrev = dummy;
    while (true) {
        let kth = groupPrev;
        for (let i = 0; i < k && kth !== null; i++) {
            kth = kth.next;
        }
        if (kth === null) {
            break;
        }
        const groupNext = kth.next;
        let prev = groupNext;
        let curr = groupPrev.next;
        while (curr !== groupNext) {
            const next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        const first = groupPrev.next;
        groupPrev.next = kth;
        groupPrev = first;
    }
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'reverse_k_group',
    approach:
      'group_prev is the node just before the next group (a dummy at first). Walk k nodes from it to find kth. If there are fewer than k, stop. ' +
      'Reverse the group like Reverse Linked List, but start prev at group_next (the node after the group), so the group\'s new end links to the rest. ' +
      'Then point group_prev at kth (the group\'s new first node), and move group_prev to the group\'s old first node, which is now its last.',
    code: `def reverse_k_group(head: ListNode | None, k: int) -> ListNode | None:
    dummy = ListNode(0, head)
    group_prev = dummy
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next if kth else None
        if kth is None:
            break
        group_next = kth.next
        prev = group_next
        curr = group_prev.next
        while curr is not group_next:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        first = group_prev.next
        group_prev.next = kth
        group_prev = first
    return dummy.next`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25],
    vars: { group_prev: 'groupPrev', group_next: 'groupNext', nxt: 'next' },
    watch: [
      'group_prev.val',
      'kth.val if kth else None',
      'prev.val if prev else None',
      'curr.val if curr else None',
    ],
    iterationColumns: ['group_prev.val', 'kth.val if kth else None'],
  },
  watch: ['groupPrev?.val', 'kth?.val', 'prev?.val', 'curr?.val'],
  iterationColumns: ['groupPrev.val', 'kth?.val'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const main = linkedList('list-nodes', v.dummy, 'dummy → list');
    main.paint(v.dummy, 'dim');
    const reversing = ctx.line >= 14 && ctx.line <= 21 && v.prev !== undefined;
    const group = reversing ? linkedList('reversed-group', v.prev, 'group reversed so far (from prev)') : undefined;
    for (const l of group ? [main, group] : [main]) {
      l.point('groupPrev', v.groupPrev, 'purple');
      l.point('kth', v.kth, 'green');
      l.point('curr', v.curr, 'blue');
      if (reversing) l.point('prev', v.prev, 'orange');
    }
    let message: Visual['message'];
    if (ctx.line === 9 && ctx.kind === 'test') {
      message = ctx.cond ? { text: `Fewer than ${v.k} nodes left: stop`, tone: 'info' } : { text: `kth found: a full group of ${v.k}`, tone: 'info' };
    }
    if (ctx.line === 22) message = { text: 'Connect groupPrev to kth, the group\'s new first node', tone: 'info' };
    return visual(ctx, [main.a, group?.a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const reverseNodesInKGroup = defineProblem({
  id: 'reverse-nodes-in-k-group',
  title: 'Reverse Nodes in k-Group',
  difficulty: 'Hard',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/reverse-nodes-in-k-group',
  description:
    'You are given the head of a singly linked list head and a positive integer k. Reverse the nodes of the list k at a time ' +
    'and return the modified list. If the number of nodes is not a multiple of k, the nodes at the end stay as they are. ' +
    'Change only the links, not the values. The list has at least one node.',
  solutions: [arrayOfNodes, inPlace],
});
