import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, linkedList, mark, pointer, range, visual } from './draw';
import { LIST_NODE, list } from './linked';

/*
 * Merge Two Sorted Lists (NeetCode 150 · Linked List)
 * Two solutions:
 * - Collect and sort: copy all values into an array, sort it, and build a new list (O((m + n) log(m + n)))
 * - Splice:           walk both lists and link the smaller front node to the merged list each time (O(m + n))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [list([1, 2, 4]), list([1, 3, 5])], expected: list([1, 1, 2, 3, 4, 5]) },
  { name: 'Example 2', args: [list([]), list([1, 2])], expected: list([1, 2]) },
  { name: 'Example 3', args: [list([]), list([])], expected: list([]) },
];

/** The merged list from dummy: dummy is dim, the linked part is done, and nodes after tail are dim. */
function mergedList(ctx: { vars: Record<string, Value> }) {
  const m = linkedList('merged', ctx.vars.dummy, 'merged (from dummy)');
  const t = m.at(ctx.vars.tail);
  if (m.nodes.length) mark(m.a, [[0, 'dim']]);
  if (t !== undefined && t < m.nodes.length) mark(m.a, [...range(1, t + 1, 'done'), ...range(t + 1, m.nodes.length, 'dim')]);
  m.point('tail', ctx.vars.tail, 'purple');
  return m;
}

// ════════════════════════════ Solution 1: Collect and sort ════════════════════════════
const collect: SolutionSource = {
  name: 'Collect and sort',
  approach:
    'Ignore that the lists are sorted. Copy every value from both lists into one array, sort it, ' +
    'and build a new list from the sorted values. A dummy node in front makes adding the first node the same as adding any other.',
  complexity: { time: 'O((m + n) log(m + n))', space: 'O(m + n)' },
  functionName: 'mergeTwoLists',
  code:
    `function mergeTwoLists(list1, list2) {
    const values = [];
    for (let curr = list1; curr !== null; curr = curr.next) {
        values.push(curr.val);
    }
    for (let curr = list2; curr !== null; curr = curr.next) {
        values.push(curr.val);
    }
    values.sort((a, b) => a - b);
    const dummy = new ListNode();
    let tail = dummy;
    for (const v of values) {
        tail.next = new ListNode(v);
        tail = tail.next;
    }
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'merge_two_lists',
    code: `def merge_two_lists(list1: ListNode | None, list2: ListNode | None) -> ListNode | None:
    values = []
    curr = list1
    while curr:
        values.append(curr.val)
        curr = curr.next
    curr = list2
    while curr:
        values.append(curr.val)
        curr = curr.next
    values.sort()
    dummy = ListNode()
    tail = dummy
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next`,
    lines: [1, 2, 3, 3, 4, 3, 6, 6, 7, 6, 9, 10, 11, 12, 13, 14, 16],
    watch: ['curr.val if curr else None', 'values', 'tail.val'],
    iterationColumns: ['curr.val if curr else None', 'values'],
  },
  watch: ['curr?.val', 'values', 'tail?.val'],
  iterationColumns: ['curr?.val', 'values'],
  cases: CASES,
  visualize(ctx) {
    const reading = ctx.line <= 8;
    const l1 = linkedList('list1-nodes', ctx.vars.list1, 'list1');
    const l2 = linkedList('list2-nodes', ctx.vars.list2, 'list2');
    if (reading && ctx.loop?.line === 3) l1.point('curr', ctx.vars.curr, 'blue');
    if (reading && ctx.loop?.line === 6) l2.point('curr', ctx.vars.curr, 'blue');
    const values = ctx.vars.values as Value[] | undefined;
    const v = values ? array('values-array', values, 'values') : undefined;
    if (v && ctx.line >= 12 && ctx.vars.v !== undefined) {
      const k = (ctx.loop?.index ?? 0);
      pointer(v, 'v', k, 'orange');
      mark(v, [...range(0, k, 'done'), [k, 'active']]);
      lift(v, k);
    }
    const m = ctx.vars.dummy ? mergedList(ctx) : undefined;
    let message: Visual['message'];
    if (ctx.line === 9) message = { text: 'Sort all the values', tone: 'info' };
    return visual(ctx, reading ? [l1.a, l2.a, v] : [v, m?.a], message);
  },
};

// ════════════════════════════ Solution 2: Splice ════════════════════════════
const splice: SolutionSource = {
  name: 'Splice',
  approach:
    'Keep a tail pointer on the last node of the merged list, starting at a dummy node. Compare the front nodes of list1 and list2. ' +
    'Link the smaller one after tail, and move that list forward. When one list runs out, link the rest of the other list. ' +
    'No new nodes are made: the old nodes are relinked.',
  complexity: { time: 'O(m + n)', space: 'O(1)' },
  functionName: 'mergeTwoLists',
  code:
    `function mergeTwoLists(list1, list2) {
    const dummy = new ListNode();
    let tail = dummy;
    while (list1 !== null && list2 !== null) {
        if (list1.val <= list2.val) {
            tail.next = list1;
            list1 = list1.next;
        } else {
            tail.next = list2;
            list2 = list2.next;
        }
        tail = tail.next;
    }
    tail.next = list1 !== null ? list1 : list2;
    return dummy.next;
}` + LIST_NODE,
  python: {
    functionName: 'merge_two_lists',
    approach:
      'Keep a tail pointer on the last node of the merged list, starting at a dummy node. Compare the front nodes of list1 and list2. ' +
      'Link the smaller one after tail, and move that list forward. When one list runs out, link the rest of the other list: ' +
      '"list1 or list2" gives the one that is not None. No new nodes are made: the old nodes are relinked.',
    code: `def merge_two_lists(list1: ListNode | None, list2: ListNode | None) -> ListNode | None:
    dummy = ListNode()
    tail = dummy
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15],
    watch: ['list1.val if list1 else None', 'list2.val if list2 else None', 'tail.val'],
    iterationColumns: ['list1.val if list1 else None', 'list2.val if list2 else None'],
  },
  watch: ['list1?.val', 'list2?.val', 'tail.val'],
  iterationColumns: ['list1?.val', 'list2?.val'],
  cases: CASES,
  visualize(ctx) {
    const l1 = linkedList('list1-nodes', ctx.vars.list1, 'list1 (not merged yet)');
    const l2 = linkedList('list2-nodes', ctx.vars.list2, 'list2 (not merged yet)');
    l1.point('list1', ctx.vars.list1, 'blue');
    l2.point('list2', ctx.vars.list2, 'orange');
    const m = ctx.vars.dummy ? mergedList(ctx) : undefined;
    let message: Visual['message'];
    if (ctx.line === 5 && ctx.kind === 'test') {
      const a = (ctx.vars.list1 as Record<string, Value>).val;
      const b = (ctx.vars.list2 as Record<string, Value>).val;
      const take1 = ctx.cond;
      lift(l1.a, 0);
      lift(l2.a, 0);
      mark(l1.a, [[0, take1 ? 'match' : 'compare']]);
      mark(l2.a, [[0, take1 ? 'compare' : 'match']]);
      message = { text: take1 ? `${a} <= ${b}: take ${a} from list1` : `${a} > ${b}: take ${b} from list2`, tone: 'info' };
    }
    if (ctx.line === 14) message = { text: 'One list is empty: link the rest of the other', tone: 'info' };
    return visual(ctx, [l1.a, l2.a, m?.a], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const mergeTwoSortedLists = defineProblem({
  id: 'merge-two-sorted-lists',
  title: 'Merge Two Sorted Lists',
  difficulty: 'Easy',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/merge-two-sorted-linked-lists',
  description:
    'You are given the heads of two sorted linked lists list1 and list2. Merge the two lists into one sorted linked list ' +
    'and return the head of the new sorted linked list. The new list should be made up of nodes from list1 and list2.',
  solutions: [collect, splice],
});
