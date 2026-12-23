import type { ArrayVisual, SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { lift, linkedList, visual } from './draw';
import { LIST_NODE, list } from './linked';

/*
 * Merge k Sorted Lists (NeetCode 150 · Linked List)
 * Two solutions:
 * - Pick the smallest head: each step, scan all k heads for the smallest node (O(N·k) for N nodes in all)
 * - Merge in pairs:         merge lists two at a time, halving the number of lists each round (O(N log k))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [[list([1, 2, 4]), list([1, 3, 5]), list([3, 6])]], expected: list([1, 1, 2, 3, 3, 4, 5, 6]) },
  { name: 'Example 2', args: [[]], expected: list([]) },
  { name: 'Example 3', args: [[list([])]], expected: list([]) },
];

type N = Record<string, Value> | null;

// ════════════════════════════ Solution 1: Pick the smallest head ════════════════════════════
const pickSmallest: SolutionSource = {
  name: 'Pick the smallest head',
  approach:
    'heads[i] is the first node of list i that is not merged yet. Each round, look at every head and find the smallest. ' +
    'Link it after tail and move that head forward. When every head is null, the merge is done.',
  complexity: { time: 'O(N · k)', space: 'O(k) for the heads' },
  functionName: 'mergeKLists',
  code:
    `function mergeKLists(lists) {
    const heads = lists.slice();
    const dummy = new ListNode();
    let tail = dummy;
    while (true) {
        let minIndex = -1;
        for (let i = 0; i < heads.length; i++) {
            if (heads[i] !== null && (minIndex === -1 || heads[i].val < heads[minIndex].val)) {
                minIndex = i;
            }
        }
        if (minIndex === -1) {
            break;
        }
        tail.next = heads[minIndex];
        tail = tail.next;
        heads[minIndex] = heads[minIndex].next;
    }
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'merge_k_lists',
    approach:
      'heads[i] is the first node of list i that is not merged yet. Each round, look at every head and find the smallest. ' +
      'Link it after tail and move that head forward. When every head is None, the merge is done. ' +
      'With heapq you can find the smallest head in O(log k) instead. Push (node.val, i, node): ' +
      'the index i breaks ties, because Python cannot compare two nodes.',
    code: `def merge_k_lists(lists: list[ListNode | None]) -> ListNode | None:
    heads = lists[:]
    dummy = ListNode()
    tail = dummy
    while True:
        min_index = -1
        for i, node in enumerate(heads):
            if node and (min_index == -1 or node.val < heads[min_index].val):
                min_index = i
        if min_index == -1:
            break
        tail.next = heads[min_index]
        tail = tail.next
        heads[min_index] = heads[min_index].next
    return dummy.next`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 15, 16, 17, 19],
    vars: { min_index: 'minIndex' },
    watch: ['node.val if node else None', 'min_index', 'tail.val'],
    iterationColumns: ['min_index', 'tail.val'],
  },
  watch: ['heads[i]?.val', 'heads[minIndex]?.val', 'minIndex'],
  iterationColumns: ['minIndex', 'tail.val'],
  cases: CASES,
  visualize(ctx) {
    const heads = (ctx.vars.heads as N[] | undefined) ?? (ctx.vars.lists as N[]);
    const i = ctx.vars.i as number | undefined;
    const minIndex = ctx.vars.minIndex as number | undefined;
    const arrays: (ArrayVisual | undefined)[] = heads.map((h, k) => {
      const l = linkedList(`list-${k}`, h, `heads[${k}]`);
      if (h !== null && h !== undefined) {
        if (k === minIndex) l.paint(h, 'match');
        if (k === i && ctx.loop?.line === 7) {
          if (k !== minIndex) l.paint(h, 'compare');
          lift(l.a, 0);
        }
      }
      return l.a;
    });
    if (ctx.vars.dummy) {
      const m = linkedList('merged', ctx.vars.dummy, 'merged (from dummy)');
      m.paint(ctx.vars.dummy, 'dim');
      m.point('tail', ctx.vars.tail, 'purple');
      // Nodes after tail still belong to a head's list.
      const t = m.at(ctx.vars.tail);
      if (t !== undefined) m.nodes.slice(t + 1).forEach((n) => m.paint(n, 'dim'));
      arrays.push(m.a);
    }
    let message: Visual['message'];
    if (ctx.line === 15 && minIndex !== undefined) {
      message = { text: `The smallest head is ${(heads[minIndex] as Record<string, Value>).val}, in list ${minIndex}`, tone: 'info' };
    }
    if (ctx.line === 13) message = { text: 'No nodes are left in any list: done', tone: 'info' };
    return visual(ctx, arrays, message);
  },
};

// ════════════════════════════ Solution 2: Merge in pairs ════════════════════════════
const mergePairs: SolutionSource = {
  name: 'Merge in pairs',
  approach:
    'Merge list 0 with list 1, list 2 with list 3, and so on. That halves the number of lists. Repeat until one list is left. ' +
    'Each round touches every node once, and there are log k rounds. mergeTwo is Merge Two Sorted Lists; it runs inside one step here.',
  complexity: { time: 'O(N log k)', space: 'O(k) for each round\'s array' },
  functionName: 'mergeKLists',
  code:
    `function mergeKLists(lists) {
    if (lists.length === 0) {
        return null;
    }
    while (lists.length > 1) {
        const merged = [];
        for (let i = 0; i < lists.length; i += 2) {
            const l1 = lists[i];
            const l2 = i + 1 < lists.length ? lists[i + 1] : null;
            merged.push(mergeTwo(l1, l2));
        }
        lists = merged;
    }
    return lists[0];
}

// Merge Two Sorted Lists (the Splice solution).
function mergeTwo(a, b) {
    const dummy = new ListNode();
    let tail = dummy;
    while (a !== null && b !== null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = a !== null ? a : b;
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'merge_k_lists',
    approach:
      'Merge list 0 with list 1, list 2 with list 3, and so on. That halves the number of lists. Repeat until one list is left. ' +
      'Each round touches every node once, and there are log k rounds. merge_two is Merge Two Sorted Lists; it runs inside one step here.',
    code: `def merge_k_lists(lists: list[ListNode | None]) -> ListNode | None:
    if not lists:
        return None
    while len(lists) > 1:
        merged = []
        for i in range(0, len(lists), 2):
            l1 = lists[i]
            l2 = lists[i + 1] if i + 1 < len(lists) else None
            merged.append(merge_two(l1, l2))
        lists = merged
    return lists[0]


# Merge Two Sorted Lists (the Splice solution).
def merge_two(a: ListNode | None, b: ListNode | None) -> ListNode | None:
    dummy = ListNode()
    tail = dummy
    while a and b:
        if a.val <= b.val:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next`,
    lines: [1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 14, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    watch: ['len(lists)', 'len(merged)'],
    iterationColumns: ['len(lists)'],
  },
  watch: ['lists.length', 'merged?.length'],
  iterationColumns: ['lists.length'],
  cases: CASES,
  visualize(ctx) {
    const lists = ctx.vars.lists as N[];
    const i = ctx.vars.i as number | undefined;
    const pairing = ctx.loop?.line === 7 && i !== undefined;
    const arrays: (ArrayVisual | undefined)[] = lists.map((h, k) => {
      const l = linkedList(`list-${k}`, h, `lists[${k}]`);
      if (pairing && (k === i || k === i + 1)) l.nodes.forEach((n) => l.paint(n, 'active'));
      if (pairing && k < i) l.nodes.forEach((n) => l.paint(n, 'done'));
      return l.a;
    });
    const merged = ctx.vars.merged as N[] | undefined;
    if (merged) merged.forEach((h, k) => arrays.push(linkedList(`merged-${k}`, h, `merged[${k}]`).a));
    let message: Visual['message'];
    if (ctx.line === 10 && i !== undefined) message = { text: `Merge lists ${i} and ${i + 1}`, tone: 'info' };
    if (ctx.line === 12) message = { text: `Next round: ${merged?.length} list(s)`, tone: 'info' };
    return visual(ctx, arrays, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const mergeKSortedLists = defineProblem({
  id: 'merge-k-sorted-lists',
  title: 'Merge k Sorted Lists',
  difficulty: 'Hard',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/merge-k-sorted-linked-lists',
  description:
    'You are given an array of k linked lists lists, where each list is sorted in ascending order. ' +
    'Return the sorted linked list that is the result of merging all of the individual linked lists.',
  solutions: [pickSmallest, mergePairs],
});
