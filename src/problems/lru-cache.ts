import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, linkedList, mark, pointer, range, visual } from './draw';

/*
 * LRU Cache (NeetCode 150 · Linked List)
 * The problem is a class with get and put. The app steps one function, so each solution is written
 * as a function that runs a list of calls, like the problem's examples (see Min Stack):
 *   ops  = ["LRUCache", "put", "get", ...]
 *   args = [[2], [1, 10], [1], ...]
 *
 * Two solutions:
 * - Map and order array: a plain array keeps keys from least to most recently used (O(n) per call)
 * - Map and linked list: a doubly linked list keeps the order, and the map points at its nodes (O(1) per call)
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['LRUCache', 'put', 'get', 'put', 'put', 'get', 'get'],
      [[2], [1, 10], [1], [2, 20], [3, 30], [2], [1]],
    ],
    expected: [null, null, 10, null, null, 20, -1],
  },
  {
    name: 'Updates and evictions',
    args: [
      ['LRUCache', 'put', 'put', 'get', 'put', 'get', 'put', 'get', 'get', 'get'],
      [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]],
    ],
    expected: [null, null, null, 1, null, -1, null, -1, 3, 4],
  },
];

/** The list of calls, with a pointer on the current one. */
function callsArray(ctx: { vars: Record<string, Value> }) {
  const ops = ctx.vars.ops as string[];
  const args = ctx.vars.args as Value[][];
  const i = ctx.vars.i as number | undefined;
  const a = { ...array('calls', ops, 'calls (arguments below)'), indexLabels: args.map((x) => x.join(', ')) };
  pointer(a, 'i', i, 'blue');
  if (i !== undefined && i < ops.length) {
    mark(a, [...range(0, i, 'done'), [i, 'active']]);
    lift(a, i);
  }
  return a;
}

// ════════════════════════════ Solution 1: Map and order array ════════════════════════════
const orderArray: SolutionSource = {
  name: 'Map and order array',
  approach:
    'A map holds key → value. An array holds the keys in use order: the least recently used first, the most recent last. ' +
    'get and put move the key to the end of the array. When a new key does not fit, remove the first key of the array. ' +
    'Finding and removing a key in the array is O(n), so this is slow for big caches.',
  complexity: { time: 'O(n) per call', space: 'O(capacity)' },
  functionName: 'runLRUCache',
  code: `function runLRUCache(ops, args) {
    let capacity = 0;
    const cache = new Map();
    const order = [];
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'LRUCache') {
            capacity = args[i][0];
            out.push(null);
        } else if (op === 'get') {
            const key = args[i][0];
            if (!cache.has(key)) {
                out.push(-1);
                continue;
            }
            order.splice(order.indexOf(key), 1);
            order.push(key);
            out.push(cache.get(key));
        } else if (op === 'put') {
            const key = args[i][0];
            if (cache.has(key)) {
                order.splice(order.indexOf(key), 1);
            } else if (cache.size === capacity) {
                const lru = order.shift();
                cache.delete(lru);
            }
            cache.set(key, args[i][1]);
            order.push(key);
            out.push(null);
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_lru_cache',
    approach:
      'A dict holds key → value. A deque holds the keys in use order: the least recently used first, the most recent last. ' +
      'get and put move the key to the end of the deque. When a new key does not fit, popleft removes the first key. ' +
      'Finding and removing a key in the deque is O(n), so this is slow for big caches. ' +
      'Worth knowing: collections.OrderedDict keeps the order and the values together. ' +
      'Its move_to_end(key) and popitem(last=False) make every call O(1).',
    code: `from collections import deque


def run_lru_cache(ops: list[str], args: list[list[int]]) -> list[int | None]:
    capacity = 0
    cache = {}
    order = deque()
    out = []
    for i, op in enumerate(ops):
        if op == "LRUCache":
            capacity = args[i][0]
            out.append(None)
        elif op == "get":
            key = args[i][0]
            if key not in cache:
                out.append(-1)
                continue
            order.remove(key)
            order.append(key)
            out.append(cache[key])
        else:
            key, value = args[i]
            if key in cache:
                order.remove(key)
            elif len(cache) == capacity:
                lru = order.popleft()
                del cache[lru]
            cache[key] = value
            order.append(key)
            out.append(None)
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 28, 29, 30, 33],
    watch: ['op', 'key', 'order', 'cache'],
    iterationColumns: ['op', 'order', 'out'],
  },
  watch: ['op', 'key', 'order', 'cache'],
  iterationColumns: ['op', 'order', 'out'],
  cases: CASES,
  visualize(ctx) {
    const order = (ctx.vars.order as Value[] | undefined) ?? [];
    const cache = ctx.vars.cache as Map<Value, Value> | undefined;
    const o = { ...array('order-keys', order, 'order (least → most recent)'), ids: order.map(String), indexLabels: order.map((k) => `= ${cache?.get(k)}`) };
    let message: Visual['message'];
    if (ctx.line === 25 && order.length) {
      mark(o, [[0, 'mismatch']]);
      message = { text: `The cache is full: evict key ${order[0]}, the least recently used`, tone: 'warning' };
    }
    const key = ctx.vars.key;
    const k = order.indexOf(key as Value);
    if (k >= 0 && ctx.line !== 25) {
      mark(o, [[k, 'active']]);
      lift(o, k);
    }
    if (ctx.line === 17) message = { text: `Move key ${key} to the most recent end`, tone: 'info' };
    if (ctx.line === 14) message = { text: `Key ${key} is not in the cache: -1`, tone: 'warning' };
    const out = ctx.vars.out as Value[] | undefined;
    return visual(ctx, [callsArray(ctx), o, out ? array('out-values', out, 'out') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Map and linked list ════════════════════════════
const linkedListSolution: SolutionSource = {
  name: 'Map and linked list',
  approach:
    'A doubly linked list keeps the nodes in use order, between two dummy nodes: left (least recent side) and right (most recent side). ' +
    'The map holds key → node, so a node is found in O(1). Each node knows its prev and next, so it is unlinked in O(1). ' +
    'get and put move the node next to right. When the cache is too big, remove the node after left.',
  complexity: { time: 'O(1) per call', space: 'O(capacity)' },
  functionName: 'runLRUCache',
  code: `function runLRUCache(ops, args) {
    let capacity = 0;
    const cache = new Map();
    const left = new Node(0, 0);
    const right = new Node(0, 0);
    left.next = right;
    right.prev = left;
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        if (op === 'LRUCache') {
            capacity = args[i][0];
            out.push(null);
        } else if (op === 'get') {
            const node = cache.get(args[i][0]);
            if (node === undefined) {
                out.push(-1);
                continue;
            }
            remove(node);
            insert(node, right);
            out.push(node.val);
        } else if (op === 'put') {
            const key = args[i][0];
            if (cache.has(key)) {
                remove(cache.get(key));
            }
            const node = new Node(key, args[i][1]);
            cache.set(key, node);
            insert(node, right);
            if (cache.size > capacity) {
                const lru = left.next;
                remove(lru);
                cache.delete(lru.key);
            }
            out.push(null);
        }
    }
    return out;
}

// Unlinks a node from the list.
function remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
}

// Links a node just before right (the most recent end).
function insert(node, right) {
    const prev = right.prev;
    prev.next = node;
    node.prev = prev;
    node.next = right;
    right.prev = node;
}

class Node {
    constructor(key, val) {
        this.key = key;
        this.val = val;
        this.prev = null;
        this.next = null;
    }
}`,
  python: {
    functionName: 'run_lru_cache',
    approach:
      'A doubly linked list keeps the nodes in use order, between two dummy nodes: left (least recent side) and right (most recent side). ' +
      'The dict holds key → node, so a node is found in O(1). Each node knows its prev and next, so it is unlinked in O(1). ' +
      'get and put move the node next to right. When the cache is too big, remove the node after left.',
    code: `def run_lru_cache(ops: list[str], args: list[list[int]]) -> list[int | None]:
    capacity = 0
    cache = {}
    left = Node(0, 0)
    right = Node(0, 0)
    left.next = right
    right.prev = left
    out = []
    for i, op in enumerate(ops):
        if op == "LRUCache":
            capacity = args[i][0]
            out.append(None)
        elif op == "get":
            node = cache.get(args[i][0])
            if node is None:
                out.append(-1)
                continue
            remove(node)
            insert(node, right)
            out.append(node.val)
        else:
            key, value = args[i]
            if key in cache:
                remove(cache[key])
            node = Node(key, value)
            cache[key] = node
            insert(node, right)
            if len(cache) > capacity:
                lru = left.next
                remove(lru)
                del cache[lru.key]
            out.append(None)
    return out


class Node:
    def __init__(self, key: int, val: int):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None


# Unlinks a node from the list.
def remove(node: Node) -> None:
    node.prev.next = node.next
    node.next.prev = node.prev


# Links a node just before right (the most recent end).
def insert(node: Node, right: Node) -> None:
    prev = right.prev
    prev.next = node
    node.prev = prev
    node.next = right
    right.prev = node`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 36, 39, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    // cache.get gives None for a missing key. In a drawing, null is the end of the list, so leave it out.
    convert: ({ node, ...v }) => (node ? { ...v, node } : v),
    watch: ['op', 'node.key if node else None', 'len(cache)'],
    iterationColumns: ['op', 'len(cache)', 'out'],
  },
  watch: ['op', 'node?.key', 'cache.size'],
  iterationColumns: ['op', 'cache.size', 'out'],
  cases: CASES,
  visualize(ctx) {
    const l = linkedList('recency', ctx.vars.left, 'left (least recent) … right (most recent), value with key below');
    l.paint(ctx.vars.left, 'dim');
    l.paint(ctx.vars.right, 'dim');
    l.a.indexLabels = l.nodes.map((n) => (n === ctx.vars.left ? 'left' : n === ctx.vars.right ? 'right' : `key ${n.key}`));
    l.point('node', ctx.vars.node, 'orange');
    l.point('lru', ctx.vars.lru, 'pink');
    const cache = ctx.vars.cache as Map<Value, Value> | undefined;
    const keys = cache ? [...cache.keys()] : [];
    const c = { ...array('cache-keys', keys, 'cache (keys in the map)'), ids: keys.map(String) };
    let message: Visual['message'];
    if (ctx.line === 20) message = { text: 'Unlink the node, then put it next to right', tone: 'info' };
    if (ctx.line === 33) {
      l.paint(ctx.vars.lru, 'mismatch');
      message = { text: 'Too many keys: remove the node after left, the least recently used', tone: 'warning' };
    }
    if (ctx.line === 17) message = { text: 'Not in the cache: -1', tone: 'warning' };
    const out = ctx.vars.out as Value[] | undefined;
    return visual(ctx, [callsArray(ctx), l.a, c, out ? array('out-values', out, 'out') : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const lruCache = defineProblem({
  id: 'lru-cache',
  title: 'LRU Cache',
  difficulty: 'Medium',
  category: 'Linked List',
  url: 'https://neetcode.io/problems/lru-cache',
  description:
    'Implement the Least Recently Used (LRU) cache class LRUCache. LRUCache(capacity) makes a cache with a positive size. ' +
    'get(key) returns the value of the key if it exists, or -1. put(key, value) updates the value if the key exists, or adds the pair. ' +
    'If the number of keys goes over the capacity, remove the least recently used key. get and put must each run in O(1) on average.',
  solutions: [orderArray, linkedListSolution],
});
