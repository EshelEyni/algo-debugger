import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { listNodes } from '../engine/format';
import { objectId } from '../engine/tracer';
import { array, linkedList, mark, visual, type DrawnList } from './draw';
import { randomList } from './linked';

/*
 * Copy List With Random Pointer (NeetCode 150 · Linked List)
 * Two solutions:
 * - Hash map:    map each old node to its copy, then set the copies' next and random from the map (O(n) space)
 * - Interleave:  put each copy right after its original, so a copy's random is original.random.next (O(1) extra space)
 *
 * Under each node, "r: k" means its random pointer goes to node k of the same row ("r: -" is null).
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [randomList([[3, null], [7, 3], [4, 0], [5, 1]])], expected: randomList([[3, null], [7, 3], [4, 0], [5, 1]]) },
  { name: 'Example 2', args: [randomList([[1, null], [2, 2], [3, 2]])], expected: randomList([[1, null], [2, 2], [3, 2]]) },
];

const NODE_CLASS = `

class Node {
    constructor(val, next = null, random = null) {
        this.val = val;
        this.next = next;
        this.random = random;
    }
}`;

type N = Record<string, Value>;

/** "r: k" under each node: where its random pointer goes in `row`. */
function randomLabels(nodes: N[], row: N[] = nodes): string[] {
  return nodes.map((n) => {
    if (n.random === null || n.random === undefined) return 'r: -';
    const k = row.indexOf(n.random as N);
    return k >= 0 ? `r: ${k}` : 'r: ?';
  });
}

function withRandom(l: DrawnList): DrawnList {
  l.a.indexLabels = randomLabels(l.nodes);
  return l;
}

// ════════════════════════════ Solution 1: Hash map ════════════════════════════
const hashMap: SolutionSource = {
  name: 'Hash map',
  approach:
    'Pass 1: make a copy of every node (value only) and store old node → copy in a map. ' +
    'Pass 2: for each old node, set copy.next to the copy of old.next, and copy.random to the copy of old.random. ' +
    'The map finds the copy of any node in O(1).',
  complexity: { time: 'O(n)', space: 'O(n) for the map' },
  functionName: 'copyRandomList',
  code:
    `function copyRandomList(head) {
    const oldToCopy = new Map();
    let curr = head;
    while (curr !== null) {
        oldToCopy.set(curr, new Node(curr.val));
        curr = curr.next;
    }
    curr = head;
    while (curr !== null) {
        const copy = oldToCopy.get(curr);
        copy.next = curr.next === null ? null : oldToCopy.get(curr.next);
        copy.random = curr.random === null ? null : oldToCopy.get(curr.random);
        curr = curr.next;
    }
    return head === null ? null : oldToCopy.get(head);
}` + NODE_CLASS,
  python: {
    functionName: 'copy_random_list',
    approach:
      'Pass 1: make a copy of every node (value only) and store old node → copy in a dict. ' +
      'Pass 2: for each old node, set copy.next to the copy of old.next, and copy.random to the copy of old.random. ' +
      'The dict finds the copy of any node in O(1). A node can be a key, because Python hashes it by identity, not by value. ' +
      'get(None) returns None, so a missing next or random needs no special case.',
    complexity: { time: 'O(n)', space: 'O(n) for the dict' },
    code: `class Node:
    def __init__(self, val, next=None, random=None):
        self.val = val
        self.next = next
        self.random = random


def copy_random_list(head: Node | None) -> Node | None:
    old_to_copy = {}
    curr = head
    while curr:
        old_to_copy[curr] = Node(curr.val)
        curr = curr.next
    curr = head
    while curr:
        copy = old_to_copy[curr]
        copy.next = old_to_copy.get(curr.next)
        copy.random = old_to_copy.get(curr.random)
        curr = curr.next
    return old_to_copy.get(head)`,
    lines: [0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 15],
    vars: { old_to_copy: 'oldToCopy' },
    watch: ['curr.val if curr else None', 'len(old_to_copy)'],
    iterationColumns: ['curr.val if curr else None', 'len(old_to_copy)'],
  },
  watch: ['curr?.val', 'oldToCopy.size'],
  iterationColumns: ['curr?.val', 'oldToCopy.size'],
  cases: CASES,
  visualize(ctx) {
    const l = withRandom(linkedList('original', ctx.vars.head, 'original'));
    l.point('curr', ctx.vars.curr, 'blue');
    const map = ctx.vars.oldToCopy as Map<Value, Value> | undefined;
    if (ctx.done) {
      const copy = withRandom(linkedList('copy-list', ctx.returned, 'copy'));
      return visual(ctx, [l.a, copy.a]);
    }
    if (!map) return visual(ctx, [l.a]);
    // The copies in map order (the same order as the original list), with their random pointers so far.
    const copies = [...map.values()] as N[];
    const row = {
      ...array('copies', copies.map((c) => c.val), 'copies (map values)'),
      ids: copies.map((c, k) => objectId(c) ?? k),
      indexLabels: randomLabels(copies),
    };
    const pass2 = ctx.loop?.line === 9 || ctx.line >= 10;
    const k = l.at(ctx.vars.curr);
    if (pass2 && k !== undefined) mark(row, copies.map((_, j) => [j, j < k ? 'done' : j === k ? 'active' : 'dim'] as [number, 'done' | 'active' | 'dim']));
    let message: Visual['message'];
    if (ctx.line === 5) message = { text: 'Make a copy and remember old → copy', tone: 'info' };
    if (ctx.line === 12) message = { text: 'copy.random = the copy of curr.random', tone: 'info' };
    return visual(ctx, [l.a, row], message);
  },
};

// ════════════════════════════ Solution 2: Interleave ════════════════════════════
const interleave: SolutionSource = {
  name: 'Interleave',
  approach:
    'Pass 1: put each copy right after its original: A → A\' → B → B\' → … ' +
    'Pass 2: the copy of curr.random is curr.random.next, so set curr.next.random = curr.random.next. ' +
    'Pass 3: split the list back into the originals and the copies.',
  complexity: { time: 'O(n)', space: 'O(1) besides the copies' },
  functionName: 'copyRandomList',
  code:
    `function copyRandomList(head) {
    let curr = head;
    while (curr !== null) {
        const copy = new Node(curr.val, curr.next);
        curr.next = copy;
        curr = copy.next;
    }
    curr = head;
    while (curr !== null) {
        if (curr.random !== null) {
            curr.next.random = curr.random.next;
        }
        curr = curr.next.next;
    }
    const newHead = head === null ? null : head.next;
    curr = head;
    while (curr !== null) {
        const copy = curr.next;
        curr.next = copy.next;
        copy.next = copy.next === null ? null : copy.next.next;
        curr = curr.next;
    }
    return newHead;
}` + NODE_CLASS,
  python: {
    functionName: 'copy_random_list',
    code: `class Node:
    def __init__(self, val, next=None, random=None):
        self.val = val
        self.next = next
        self.random = random


def copy_random_list(head: Node | None) -> Node | None:
    curr = head
    while curr:
        copy = Node(curr.val, curr.next)
        curr.next = copy
        curr = copy.next
    curr = head
    while curr:
        if curr.random:
            curr.next.random = curr.random.next
        curr = curr.next.next
    new_head = head.next if head else None
    curr = head
    while curr:
        copy = curr.next
        curr.next = copy.next
        copy.next = copy.next.next if copy.next else None
        curr = curr.next
    return new_head`,
    lines: [0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 13, 15, 16, 17, 18, 19, 20, 21, 23],
    vars: { new_head: 'newHead' },
    watch: ['curr.val if curr else None', 'copy.val if copy else None'],
    iterationColumns: ['curr.val if curr else None'],
  },
  watch: ['curr?.val', 'copy?.val'],
  iterationColumns: ['curr?.val'],
  cases: CASES,
  visualize(ctx) {
    const l = withRandom(linkedList('original', ctx.vars.head, 'head'));
    // The originals were all seen at the first step, so they have the lowest ids. Copies come later.
    const n = listNodes(ctx.input.head).nodes.length;
    const firstCopyId = (objectId(ctx.vars.head) ?? 0) + n;
    for (const node of l.nodes) if ((objectId(node) ?? 0) >= firstCopyId) l.paint(node, 'compare');
    l.point('curr', ctx.vars.curr, 'blue');
    l.point('copy', ctx.vars.copy, 'orange');
    const arrays = [l.a];
    if (ctx.vars.newHead !== undefined) {
      const c = withRandom(linkedList('copy-list', ctx.vars.newHead, 'copy (newHead)'));
      c.point('copy', ctx.vars.copy, 'orange');
      arrays.push(c.a);
    }
    let message: Visual['message'];
    if (ctx.line === 4) message = { text: 'Put a copy right after curr (copies are highlighted)', tone: 'info' };
    if (ctx.line === 11) message = { text: "The copy of curr.random sits right after it: curr.random.next", tone: 'info' };
    if (ctx.line === 19) message = { text: 'Unweave: originals link to originals, copies to copies', tone: 'info' };
    return visual(ctx, arrays, message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const copyListWithRandomPointer = defineProblem({
  id: 'copy-list-with-random-pointer',
  title: 'Copy List With Random Pointer',
  difficulty: 'Medium',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/copy-linked-list-with-random-pointer',
  description:
    'You are given the head of a linked list of length n. Each node has a value, a next pointer, and a random pointer ' +
    'that points to any node in the list or to null. Make a deep copy of the list: n new nodes, with the same values and ' +
    'the same next and random structure, and none of them pointing to the original nodes. Return the head of the copy.',
  solutions: [hashMap, interleave],
});
