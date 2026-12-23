import type { Value } from '../../types/trace';
import { className, isGraphNode, isListNode, isTreeNode, listNodes, treeLevelOrder, type ChildEntry } from '../format';

/**
 * Prints values the way Python's repr does: None, True, 'a', (1, 2), {3: 0}.
 * Linked lists, trees and graph nodes print in the same short form as in JavaScript mode.
 *
 * One limit: a TypeScript number has no int / float type, so the float 2.0 prints as 2.
 */

/** A piece of printed text with its color class. `item` marks the pieces of one top-level list item. */
export interface Part {
  text: string;
  cls: string;
  item?: number;
}

function quote(s: string): string {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  const body = s
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r')
    .replaceAll(q, `\\${q}`);
  return q + body + q;
}

function numberText(n: number): string {
  if (Number.isNaN(n)) return 'nan';
  if (!Number.isFinite(n)) return n > 0 ? 'inf' : '-inf';
  return Object.is(n, -0) ? '-0.0' : String(n);
}

export function pythonParts(root: Value, maxItems = Infinity): Part[] {
  const out: Part[] = [];
  let item: number | undefined;
  const put = (text: string, cls: string) => out.push(item === undefined ? { text, cls } : { text, cls, item });

  const series = (list: (() => void)[], depth: number) => {
    list.slice(0, maxItems).forEach((write, i) => {
      if (i > 0) put(', ', 'v-punct');
      if (depth === 0) item = i;
      write();
      if (depth === 0) item = undefined;
    });
    if (list.length > maxItems) put(', …', 'v-punct');
  };

  const write = (v: Value, seen: object[]) => {
    if (v === null || v === undefined) return put('None', 'v-null');
    if (typeof v === 'boolean') return put(v ? 'True' : 'False', 'v-bool');
    if (typeof v === 'number') return put(numberText(v), 'v-num');
    if (typeof v === 'string') return put(quote(v), 'v-str');
    if (isListNode(v)) return put(listText(v), 'v-list');
    if (isTreeNode(v)) return put(`Tree [${treeLevelOrder(v).map((x) => formatPython(x)).join(', ')}]`, 'v-list');
    if (isGraphNode(v)) {
      const n = v as { val: Value; neighbors: { val: Value }[] };
      return put(`Node ${formatPython(n.val)} (${n.neighbors.map((x) => formatPython(x?.val)).join(', ')})`, 'v-list');
    }
    const name = className(v);
    if (seen.includes(v)) return put('...', 'v-punct');
    const inside = [...seen, v];
    const depth = seen.length;
    const wrap = (open: string, close: string, list: (() => void)[]) => {
      put(open, 'v-punct');
      series(list, depth);
      put(close, 'v-punct');
    };
    if (Array.isArray(v)) {
      const items = v.map((x) => () => write(x, inside));
      if (name === 'tuple') return wrap('(', v.length === 1 ? ',)' : ')', items);
      if (!name) return wrap('[', ']', items);
      put(name, 'v-type');
      return wrap('([', '])', items);
    }
    if (v instanceof Set) {
      if (v.size === 0) return put(`${name ?? 'set'}()`, 'v-type');
      if (name) put(name, 'v-type');
      return wrap(name ? '({' : '{', name ? '})' : '}', [...v].map((x) => () => write(x, inside)));
    }
    if (v instanceof Map) {
      if (name) put(name, 'v-type');
      const items = [...v].map(([k, x]) => () => {
        write(k, inside);
        put(': ', 'v-punct');
        write(x, inside);
      });
      return wrap(name ? '({' : '{', name ? '})' : '}', items);
    }
    const props = Object.entries(v);
    // A function, an iterator or a very large int: its text is kept as the class name.
    if (props.length === 0) return put(name ?? 'object', 'v-type');
    put(name ?? 'object', 'v-type');
    wrap('(', ')', props.map(([k, x]) => () => {
      put(k, 'v-key');
      put('=', 'v-punct');
      write(x, inside);
    }));
  };

  write(root, []);
  return out;
}

/** "1 → 2 → None". A cycle ends with "↺ 1" (back to index 1). */
function listText(head: Value): string {
  const { nodes, cycleTo } = listNodes(head);
  const parts = nodes.map((n) => {
    const label = 'key' in n ? `${formatPython(n.key)}:${formatPython(n.val)}` : formatPython(n.val);
    if (!('random' in n)) return label;
    return `${label} (r:${n.random === null ? 'None' : nodes.indexOf(n.random as Record<string, Value>)})`;
  });
  return [...parts, cycleTo === undefined ? 'None' : `↺ ${cycleTo}`].join(' → ');
}

export function formatPython(v: Value): string {
  return pythonParts(v)
    .map((p) => p.text)
    .join('');
}

/** The rows shown when a value is opened in Scope or Watch, like a Python debugger: items, then len(). */
export function pythonChildren(v: unknown): ChildEntry[] {
  const size = (n: number): ChildEntry => ({ name: 'len()', value: n, meta: true });
  if (Array.isArray(v)) return [...v.map((x, i) => ({ name: String(i), value: x })), size(v.length)];
  if (v instanceof Set) return [...[...v].map((x, i) => ({ name: String(i), value: x })), size(v.size)];
  if (v instanceof Map) return [...[...v].map(([k, x]) => ({ name: formatPython(k), value: x })), size(v.size)];
  if (v !== null && typeof v === 'object') return Object.entries(v).map(([name, value]) => ({ name, value }));
  return [];
}
