import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, linkedList, mark, visual } from './draw';
import { classCalls, classResults, field } from './design';

/*
 * LRU Cache (NeetCode 150 · Linked List)
 * Each solution is a class with get and put. A test case is a list of calls, like the problem's examples:
 *   ops  = ["LRUCache", "put", "get", ...]
 *   args = [[2], [1, 10], [1], ...]
 * The app creates the object and makes the calls one by one. It steps through every line of every method.
 *
 * Two solutions:
 * - Map and order array: a plain array keeps keys from least to most recently used (O(n) per call)
 * - Map and linked list: a doubly linked list keeps the order, and the map points at its nodes (O(1) per call)
 *   Its remove and insert methods run as part of the line that calls them. Step Into shows their lines.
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

// ════════════════════════════ Solution 1: Map and order array ════════════════════════════
const orderArray: SolutionSource = {
  name: 'Map and order array',
  approach:
    'A map holds key → value. An array holds the keys in use order: the least recently used first, the most recent last. ' +
    'get and put move the key to the end of the array. When a new key does not fit, remove the first key of the array. ' +
    'Finding and removing a key in the array is O(n), so this is slow for big caches.',
  complexity: { time: 'O(n) per call', space: 'O(capacity)' },
  functionName: 'LRUCache',
  code: `class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.cache = new Map();
        this.order = [];
    }

    get(key) {
        if (!this.cache.has(key)) {
            return -1;
        }
        this.order.splice(this.order.indexOf(key), 1);
        this.order.push(key);
        return this.cache.get(key);
    }

    put(key, value) {
        if (this.cache.has(key)) {
            this.order.splice(this.order.indexOf(key), 1);
        } else if (this.cache.size === this.capacity) {
            const lru = this.order.shift();
            this.cache.delete(lru);
        }
        this.cache.set(key, value);
        this.order.push(key);
    }
}`,
  python: {
    functionName: 'LRUCache',
    approach:
      'A dict holds key → value. A deque holds the keys in use order: the least recently used first, the most recent last. ' +
      'get and put move the key to the end of the deque. When a new key does not fit, popleft removes the first key. ' +
      'Finding and removing a key in the deque is O(n), so this is slow for big caches. ' +
      'Worth knowing: collections.OrderedDict keeps the order and the values together. ' +
      'Its move_to_end(key) and popitem(last=False) make every call O(1).',
    code: `from collections import deque


class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}
        self.order = deque()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.order.remove(key)
        self.order.append(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.order.remove(key)
        elif len(self.cache) == self.capacity:
            lru = self.order.popleft()
            del self.cache[lru]
        self.cache[key] = value
        self.order.append(key)`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 0, 8, 9, 10, 12, 13, 14, 0, 17, 18, 19, 20, 21, 22, 24, 25],
    vars: { self: 'this' },
    watch: ['key', 'self.order', 'self.cache', 'self.capacity'],
    iterationColumns: ['key', 'self.order', 'self.cache'],
  },
  watch: ['key', 'this.order', 'this.cache', 'this.capacity'],
  iterationColumns: ['key', 'this.order', 'this.cache'],
  cases: CASES,
  visualize(ctx) {
    const order = field<Value[]>(ctx, 'order') ?? [];
    const cache = field<Map<Value, Value>>(ctx, 'cache');
    const o = { ...array('order-keys', order, 'order (least → most recent)'), ids: order.map(String), indexLabels: order.map((k) => `= ${cache?.get(k)}`) };
    let message: Visual['message'];
    const evict = ctx.line === 21 && ctx.kind === 'line';
    if (evict && order.length) {
      mark(o, [[0, 'mismatch']]);
      message = { text: `The cache is full: evict key ${order[0]}, the least recently used`, tone: 'warning' };
    }
    const key = ctx.vars.key;
    const k = order.indexOf(key as Value);
    if (k >= 0 && !evict) {
      mark(o, [[k, 'active']]);
      lift(o, k);
    }
    if (ctx.line === 12 && ctx.kind === 'line') message = { text: `Move key ${key} to the most recent end`, tone: 'info' };
    if (ctx.line === 10 && ctx.kind === 'line') message = { text: `Key ${key} is not in the cache: -1`, tone: 'warning' };
    return visual(ctx, [classCalls(ctx), o, classResults(ctx)], message);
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
  functionName: 'LRUCache',
  code: `class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.cache = new Map();
        this.left = new Node(0, 0);
        this.right = new Node(0, 0);
        this.left.next = this.right;
        this.right.prev = this.left;
    }

    get(key) {
        const node = this.cache.get(key);
        if (node === undefined) {
            return -1;
        }
        this.remove(node);
        this.insert(node);
        return node.val;
    }

    put(key, value) {
        if (this.cache.has(key)) {
            this.remove(this.cache.get(key));
        }
        const node = new Node(key, value);
        this.cache.set(key, node);
        this.insert(node);
        if (this.cache.size > this.capacity) {
            const lru = this.left.next;
            this.remove(lru);
            this.cache.delete(lru.key);
        }
    }

    // Unlinks a node from the list.
    remove(node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    // Links a node just before right (the most recent end).
    insert(node) {
        const prev = this.right.prev;
        prev.next = node;
        node.prev = prev;
        node.next = this.right;
        this.right.prev = node;
    }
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
    functionName: 'LRUCache',
    approach:
      'A doubly linked list keeps the nodes in use order, between two dummy nodes: left (least recent side) and right (most recent side). ' +
      'The dict holds key → node, so a node is found in O(1). Each node knows its prev and next, so it is unlinked in O(1). ' +
      'get and put move the node next to right. When the cache is too big, remove the node after left.',
    code: `class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}
        self.left = Node(0, 0)
        self.right = Node(0, 0)
        self.left.next = self.right
        self.right.prev = self.left

    def get(self, key: int) -> int:
        node = self.cache.get(key)
        if node is None:
            return -1
        self.remove(node)
        self.insert(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.remove(self.cache[key])
        node = Node(key, value)
        self.cache[key] = node
        self.insert(node)
        if len(self.cache) > self.capacity:
            lru = self.left.next
            self.remove(lru)
            del self.cache[lru.key]

    # Unlinks a node from the list.
    def remove(self, node: "Node") -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    # Links a node just before right (the most recent end).
    def insert(self, node: "Node") -> None:
        prev = self.right.prev
        prev.next = node
        node.prev = prev
        node.next = self.right
        self.right.prev = node


class Node:
    def __init__(self, key: int, val: int):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 0, 11, 12, 13, 14, 16, 17, 18, 0, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 0, 0, 36, 37, 38, 0, 0, 42, 43, 44, 45, 46, 47, 0, 0, 0, 0, 0, 0, 0, 0],
    vars: { self: 'this' },
    // cache.get gives None for a missing key. In a drawing, null is the end of the list, so leave it out.
    convert: ({ node, ...v }) => (node ? { ...v, node } : v),
    watch: ['key', 'node.key if node else None', 'self.left', 'len(self.cache)'],
    iterationColumns: ['key', 'self.left', 'len(self.cache)'],
  },
  watch: ['key', 'node?.key', 'this.left', 'this.cache.size'],
  iterationColumns: ['key', 'this.left', 'this.cache.size'],
  cases: CASES,
  visualize(ctx) {
    const left = field(ctx, 'left');
    const right = field(ctx, 'right');
    const l = linkedList('recency', left, 'left (least recent) … right (most recent), value with key below');
    l.paint(left, 'dim');
    l.paint(right, 'dim');
    l.a.indexLabels = l.nodes.map((n) => (n === left ? 'left' : n === right ? 'right' : `key ${n.key}`));
    l.point('node', ctx.vars.node, 'orange');
    l.point('lru', ctx.vars.lru, 'pink');
    const cache = field<Map<Value, Value>>(ctx, 'cache');
    const keys = cache ? [...cache.keys()] : [];
    const c = { ...array('cache-keys', keys, 'cache (keys in the map)'), ids: keys.map(String) };
    let message: Visual['message'];
    if (ctx.line === 16 && ctx.kind === 'line') message = { text: 'Unlink the node, then put it next to right', tone: 'info' };
    if (ctx.line === 30 && ctx.kind === 'line') {
      l.paint(ctx.vars.lru, 'mismatch');
      message = { text: 'Too many keys: remove the node after left, the least recently used', tone: 'warning' };
    }
    if (ctx.line === 14 && ctx.kind === 'line') message = { text: 'Not in the cache: -1', tone: 'warning' };
    return visual(ctx, [classCalls(ctx), l.a, c, classResults(ctx)], message);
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
    'If the number of keys goes over the capacity, remove the least recently used key. get and put must each run in O(1) on average.' +
    ' Each test case is a list of calls (ops) with their arguments (args). The result shows what each call returned, or null.',
  solutions: [orderArray, linkedListSolution],
});
