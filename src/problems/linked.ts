import type { Value } from '../types/trace';
import { listNodes } from '../engine/format';

/*
 * Builders for linked list test cases. NeetCode writes a list as an array, like [1, 2, 3].
 * These turn that into real nodes: { val, next } objects, like NeetCode's ListNode.
 *
 *   list([1, 2, 3])            1 → 2 → 3 → null
 *   list([1, 2, 3, 4], 1)      1 → 2 → 3 → 4 → back to index 1 (a cycle)
 *   list([])                   null
 *   randomList([[3, null], [7, 0]])   nodes with a random pointer to an index (or null)
 */

export type Node = { val: Value; next: Node | null; random?: Node | null };

/** NeetCode's ListNode. Test cases use real instances, so the debugger shows "ListNode {val: 1, next: ListNode}". */
export class ListNode {
  constructor(
    public val: Value,
    public next: Node | null = null,
  ) {}
}

/** NeetCode's Node for Copy List with Random Pointer. The class name is "Node", as in NeetCode. */
const RandomNode = class Node {
  constructor(
    public val: Value,
    public next: Node | null = null,
    public random: Node | null = null,
  ) {}
};

/** A linked list from an array. `cycleAt` makes the last node point back to that index (-1 = no cycle). */
export function list(values: Value[], cycleAt = -1): Node | null {
  const nodes: Node[] = values.map((val) => new ListNode(val));
  nodes.forEach((n, i) => (n.next = nodes[i + 1] ?? null));
  if (cycleAt >= 0 && nodes.length > 0) nodes[nodes.length - 1].next = nodes[cycleAt];
  return nodes[0] ?? null;
}

/** A list with random pointers, from NeetCode's [val, randomIndex] pairs. */
export function randomList(pairs: [Value, number | null][]): Node | null {
  const nodes: Node[] = pairs.map(([val]) => new RandomNode(val));
  nodes.forEach((n, i) => {
    n.next = nodes[i + 1] ?? null;
    const r = pairs[i][1];
    n.random = r === null ? null : nodes[r];
  });
  return nodes[0] ?? null;
}

/** The values of a list, for tests: 1 → 2 → 3 → null gives [1, 2, 3]. */
export function toArray(head: Value): Value[] {
  return listNodes(head).nodes.map((n) => n.val);
}

/** NeetCode's ListNode class. Solutions that create nodes add it after their function. */
export const LIST_NODE = `

class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}`;
