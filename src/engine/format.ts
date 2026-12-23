import type { Value } from '../types/trace';

export type ValueKind = 'num' | 'str' | 'bool' | 'null' | 'undef' | 'array' | 'set' | 'map' | 'object';

export function kindOf(v: Value): ValueKind {
  if (v === null) return 'null';
  if (v === undefined) return 'undef';
  if (Array.isArray(v)) return 'array';
  if (v instanceof Set) return 'set';
  if (v instanceof Map) return 'map';
  switch (typeof v) {
    case 'number':
      return 'num';
    case 'string':
      return 'str';
    case 'boolean':
      return 'bool';
    default:
      return 'object';
  }
}

/**
 * A linked list node: a plain object with `val` and `next` (and maybe `key`, `prev` or `random`).
 * NeetCode's ListNode, and the nodes of a copy list or an LRU cache, all look like this.
 */
export function isListNode(v: Value): boolean {
  if (v === null || typeof v !== 'object' || Array.isArray(v) || v instanceof Set || v instanceof Map) return false;
  const next = (v as Record<string, Value>).next;
  return 'val' in v && 'next' in v && (next === null || (typeof next === 'object' && !Array.isArray(next)));
}

/** A graph node (Clone Graph): a plain object with `val` and a `neighbors` array. */
export function isGraphNode(v: Value): boolean {
  if (v === null || typeof v !== 'object' || Array.isArray(v) || v instanceof Set || v instanceof Map) return false;
  return 'val' in v && Array.isArray((v as Record<string, Value>).neighbors);
}

/** A binary tree node (TreeNode): a plain object with `val`, `left` and `right`. */
export function isTreeNode(v: Value): boolean {
  if (v === null || typeof v !== 'object' || Array.isArray(v) || v instanceof Set || v instanceof Map) return false;
  return 'val' in v && 'left' in v && 'right' in v;
}

/**
 * A tree in level order, the way LeetCode writes it: [1, 2, 3, null, 4].
 * null marks a missing child. Trailing nulls are left out.
 */
export function treeLevelOrder(root: Value): Value[] {
  const out: Value[] = [];
  const queue: Value[] = [root];
  const seen = new Set<object>();
  while (queue.length) {
    const n = queue.shift()!;
    if (!isTreeNode(n) || seen.has(n as object)) {
      out.push(null);
      continue;
    }
    seen.add(n as object);
    const t = n as Record<string, Value>;
    out.push(t.val);
    queue.push(t.left, t.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

/** The nodes of a list, following next. Stops at a repeated node; cycleTo is that node's index. */
export function listNodes(head: Value): { nodes: Record<string, Value>[]; cycleTo?: number } {
  const nodes: Record<string, Value>[] = [];
  const index = new Map<object, number>();
  let node = head;
  while (node !== null && node !== undefined && typeof node === 'object' && isListNode(node)) {
    const n = node as Record<string, Value>;
    if (index.has(n)) return { nodes, cycleTo: index.get(n) };
    index.set(n, nodes.length);
    nodes.push(n);
    node = n.next;
  }
  return { nodes };
}

/** "1 → 2 → 3 → null". A cycle ends with "↺ 1" (back to index 1). A random pointer shows as "7 (r:3)". */
function formatList(head: Record<string, Value>): string {
  const { nodes, cycleTo } = listNodes(head);
  const parts = nodes.map((n) => {
    const label = 'key' in n ? `${formatValue(n.key)}:${formatValue(n.val)}` : formatValue(n.val);
    if (!('random' in n)) return label;
    const r = n.random === null ? 'null' : nodes.indexOf(n.random as Record<string, Value>);
    return `${label} (r:${r})`;
  });
  return [...parts, cycleTo === undefined ? 'null' : `↺ ${cycleTo}`].join(' → ');
}

/** Formats a value the way Chrome's console shows it: [1, 2], Set(2) {1, 2}, Map(1) {"a" => 1}. */
export function formatValue(v: Value, seen: Set<object> = new Set()): string {
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  if (typeof v === 'object') {
    if (isListNode(v)) return formatList(v as Record<string, Value>);
    // "Tree [1, 2, 3, null, 4]": the node and everything under it, in level order.
    if (isTreeNode(v)) return `Tree [${treeLevelOrder(v).map((x) => formatValue(x)).join(', ')}]`;
    // "Node 1 (2, 4)": the node and its neighbors' values. Neighbors link back, so the whole graph is not printed.
    if (isGraphNode(v)) {
      const n = v as Record<string, Value>;
      return `Node ${formatValue(n.val)} (${(n.neighbors as Record<string, Value>[]).map((x) => formatValue(x?.val)).join(', ')})`;
    }
    if (seen.has(v)) return '[Circular]';
    seen = new Set(seen).add(v);
  }
  if (Array.isArray(v)) return `[${v.map((x) => formatValue(x, seen)).join(', ')}]`;
  if (v instanceof Set) return `Set(${v.size}) {${[...v].map((x) => formatValue(x, seen)).join(', ')}}`;
  if (v instanceof Map) {
    return `Map(${v.size}) {${[...v].map(([k, x]) => `${formatValue(k, seen)} => ${formatValue(x, seen)}`).join(', ')}}`;
  }
  if (typeof v === 'string') return JSON.stringify(v);
  if (Object.is(v, -0)) return '-0'; // like Chrome: -1 * 0 is -0 in JavaScript
  if (typeof v === 'object') {
    return `{${Object.entries(v)
      .map(([k, x]) => `${k}: ${formatValue(x, seen)}`)
      .join(', ')}}`;
  }
  return String(v);
}

/** The parts of a printed value: strings, brackets, commas, and the text between them. */
const PRINTED = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|, |[[\](){}]|[^"',[\](){}]+|./gs;

/**
 * Spreads nested arrays over lines, the way Prettier does. Each inner array gets its own row:
 *   board = [
 *     ["1", "2"],
 *     ["3", "4"]
 *   ]
 * Takes the printed text, so it works for every language. Text without nested arrays stays as it is.
 */
export function nestedLines(text: string): string {
  const parts = text.match(PRINTED) ?? [];
  /** Positions of the "[" that directly hold another array. Only these are spread. */
  const spread = new Set<number>();
  let open: number[] = [];
  parts.forEach((p, i) => {
    if ('[({'.includes(p)) {
      const outer = open.at(-1);
      if (p === '[' && outer !== undefined && parts[outer] === '[') spread.add(outer);
      open.push(i);
    } else if ('])}'.includes(p)) open.pop();
  });
  if (spread.size === 0) return text;

  open = [];
  let depth = 0;
  const line = () => `\n${'  '.repeat(depth)}`;
  return parts
    .map((p, i) => {
      if ('[({'.includes(p)) {
        open.push(i);
        if (!spread.has(i)) return p;
        depth++;
        return p + line();
      }
      if ('])}'.includes(p)) {
        const start = open.pop();
        if (start === undefined || !spread.has(start)) return p;
        depth--;
        return line() + p;
      }
      // A comma between the rows of a spread array, or between two parameters.
      const outer = open.at(-1);
      return p === ', ' && (outer === undefined || spread.has(outer)) ? `,${line()}` : p;
    })
    .join('');
}

/**
 * Deep equality for values: arrays, objects, Sets and Maps compare by content.
 * Safe for cycles (a linked list cycle, random pointers): a pair already being compared counts as equal.
 */
export function sameValue(a: Value, b: Value, seen: Map<object, object> = new Map()): boolean {
  // -0 === 0 in JavaScript, so a returned -0 matches an expected 0.
  if (Object.is(a, b) || (typeof a === 'number' && a === b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (seen.get(a) === b) return true;
  seen.set(a, b);
  const same = (x: Value, y: Value) => sameValue(x, y, seen);
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  }
  if (a instanceof Set || b instanceof Set) {
    return a instanceof Set && b instanceof Set && a.size === b.size && [...a].every((x) => [...b].some((y) => same(x, y)));
  }
  if (a instanceof Map || b instanceof Map) {
    return a instanceof Map && b instanceof Map && a.size === b.size && [...a].every(([k, x]) => b.has(k) && same(x, b.get(k)));
  }
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  // Values without parts, like a Python function or a very large int, differ only by name.
  if (ka.length === 0 && kb.length === 0) return className(a) === className(b);
  return ka.length === kb.length && ka.every((k) => k in b && same(a[k], (b as Record<string, Value>)[k]));
}

// ─────────────── Class names, so a value can print as "ListNode {…}" like Chrome ───────────────

/*
 * The tracer copies every value with structuredClone, and a copy is always a plain object.
 * So the class name of each copy is kept here, next to it. tracer.ts calls copyClassName()
 * for each copy it makes. className() then finds the name of an original or of a copy.
 */
const classNames = new WeakMap<object, string>();
const BUILT_IN = new Set(['Object', 'Array', 'Set', 'Map']);

/** The class of an object, like "ListNode". undefined for plain objects, arrays, Sets and Maps. */
export function className(v: unknown): string | undefined {
  if (v === null || typeof v !== 'object') return undefined;
  const known = classNames.get(v);
  if (known) return known;
  const name = (Object.getPrototypeOf(v) as { constructor?: { name?: string } } | null)?.constructor?.name;
  return name && !BUILT_IN.has(name) ? name : undefined;
}

/** Names the type of a value that came from Python, e.g. "tuple" for an array. */
export function setClassName(v: object, name: string) {
  classNames.set(v, name);
}

/** Gives a copy the class name of its original. */
export function copyClassName(orig: unknown, copy: unknown) {
  const name = className(orig);
  if (name && copy !== null && typeof copy === 'object') classNames.set(copy, name);
}

// ─────────────────── Expandable rows, like the Scope and Watch panes in Chrome ───────────────────

/** Chrome's "[[Entries]]" row of a Set or Map. It has no value of its own, only children. */
export class EntriesList {
  constructor(readonly items: Value[]) {}
}

/** One entry of a Map, shown as {'a' => 1}. Its children are key and value. */
export class MapEntry {
  constructor(
    readonly key: Value,
    readonly value: Value,
  ) {}
}

/** A child row. `meta` rows (length, size) are dimmed, as in Chrome. */
export interface ChildEntry {
  name: string;
  value: Value;
  meta?: boolean;
}

/** Sorts property names the way Chrome does: numbers in number order, then names A to Z. */
const byName = (a: [string, unknown], b: [string, unknown]) => a[0].localeCompare(b[0], 'en', { numeric: true });

/**
 * The children of a value when its row is opened, as Chrome shows them:
 * - array:  0, 1, 2, … then length
 * - Set:    [[Entries]] (0, 1, …) then size
 * - Map:    [[Entries]] (0: {'a' => 1}, …) then size
 * - object: its properties, sorted by name
 */
export function childEntries(v: unknown): ChildEntry[] {
  if (v instanceof EntriesList) return v.items.map((x, i) => ({ name: String(i), value: x }));
  if (v instanceof MapEntry) return [{ name: 'key', value: v.key }, { name: 'value', value: v.value }];
  if (Array.isArray(v)) return [...v.map((x, i) => ({ name: String(i), value: x })), { name: 'length', value: v.length, meta: true }];
  if (v instanceof Set) {
    return [
      { name: '[[Entries]]', value: new EntriesList([...v]) as unknown as Value },
      { name: 'size', value: v.size, meta: true },
    ];
  }
  if (v instanceof Map) {
    return [
      { name: '[[Entries]]', value: new EntriesList([...v].map(([k, x]) => new MapEntry(k, x) as unknown as Value)) as unknown as Value },
      { name: 'size', value: v.size, meta: true },
    ];
  }
  if (v !== null && typeof v === 'object') return Object.entries(v).sort(byName).map(([name, value]) => ({ name, value }));
  return [];
}

export const cls = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
