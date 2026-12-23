import type { Value } from '../../types/trace';
import { className, setClassName } from '../format';
import { setObjectId } from '../tracer';

/**
 * Values travel between TypeScript and Python as JSON (see tracer.py for the other side).
 *
 * - null, booleans, numbers and strings are written as they are.
 * - ["f", "inf"] is a float that JSON has no number for.
 * - ["r", 3] points to item 3 of the heap. The heap holds every list, set, dict and object once,
 *   so shared objects and cycles (linked lists, graphs) survive the trip.
 *
 * In TypeScript a dict is a Map, a set is a Set, and a list, tuple or deque is an array.
 * The Python type name is kept next to the value (className), so a tuple still prints as (1, 2).
 */

export type Encoded = null | boolean | number | string | ['f', string] | ['r', number];

export interface HeapNode {
  t: 'list' | 'set' | 'dict' | 'obj' | 'opaque';
  /** The type name, when it is not the plain list, set or dict. For opaque values: the text to show. */
  n?: string;
  /** The same live Python object has the same id in every step. */
  id?: number;
  v?: unknown[];
}

/** Python → TypeScript. Returns a reader for the values that share this heap. */
export function decoder(heap: HeapNode[]): (x: Encoded) => Value {
  const made = new Map<number, Value>();

  const value = (x: Encoded): Value => {
    if (!Array.isArray(x)) return x;
    if (x[0] === 'r') return ref(x[1]);
    return x[1] === 'inf' ? Infinity : x[1] === '-inf' ? -Infinity : NaN;
  };

  const ref = (i: number): Value => {
    if (made.has(i)) return made.get(i)!;
    const node = heap[i];
    const keep = <T extends Value & object>(out: T): T => {
      made.set(i, out);
      if (node.n) setClassName(out, node.n);
      if (node.id !== undefined) setObjectId(out, node.id);
      return out;
    };
    const items = (node.v ?? []) as Encoded[];
    const pairs = (node.v ?? []) as [Encoded, Encoded][];
    switch (node.t) {
      case 'list': {
        const out = keep<Value[]>([]);
        for (const x of items) out.push(value(x));
        return out;
      }
      case 'set': {
        const out = keep(new Set<Value>());
        for (const x of items) out.add(value(x));
        return out;
      }
      case 'dict': {
        const out = keep(new Map<Value, Value>());
        for (const [k, x] of pairs) out.set(value(k), value(x));
        return out;
      }
      default: {
        const out = keep<Record<string, Value>>({});
        for (const [k, x] of pairs) out[k as string] = value(x);
        return out;
      }
    }
  };

  return value;
}

/** TypeScript → Python, for the arguments of a test case. */
export function encode(root: Value): string {
  const heap: HeapNode[] = [];
  const index = new Map<object, number>();

  const value = (v: Value): Encoded => {
    if (v === undefined || v === null) return null;
    if (typeof v === 'number' && !Number.isFinite(v)) return ['f', Number.isNaN(v) ? 'nan' : v > 0 ? 'inf' : '-inf'];
    if (typeof v !== 'object') return v;
    const known = index.get(v);
    if (known !== undefined) return ['r', known];
    const at = heap.length;
    const node: HeapNode = { t: 'obj' };
    heap.push(node);
    index.set(v, at);
    if (Array.isArray(v)) {
      node.t = 'list';
      node.v = v.map(value);
    } else if (v instanceof Set) {
      node.t = 'set';
      node.v = [...v].map(value);
    } else if (v instanceof Map) {
      node.t = 'dict';
      node.v = [...v].map(([k, x]) => [value(k), value(x)]);
    } else {
      node.n = className(v);
      node.v = Object.entries(v).map(([k, x]) => [k, value(x)]);
    }
    return ['r', at];
  };

  const encoded = value(root);
  return JSON.stringify({ heap, value: encoded });
}
