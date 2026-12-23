import type { Value } from '../types/trace';
import { list } from '../problems/linked';
import { tree } from '../problems/trees';
import { isGraphNode, isListNode, isTreeNode, kindOf, listNodes, nestedLines, treeLevelOrder } from './format';

/**
 * Reads the inputs you type for your own examples, and writes them as text.
 *
 * A problem file does not say which types its function takes. So the built-in test cases show it:
 * every argument you type must look like the same argument in one of them.
 * Linked lists and trees are typed the NeetCode way: [1, 2, 3] and [1, null, 2].
 */

type Obj = Record<string, Value>;

/** What an argument is, worked out from the examples. */
type Form = 'text' | 'list' | 'lists' | 'tree' | 'plain';

/** Bigger inputs than these are refused before anything runs. Nobody could follow them on the screen. */
const MAX_ITEMS = 400;
const MAX_CHARS = 300;
const MAX_NUMBER = 1_000_000;

function formOf(examples: Value[]): Form {
  if (examples.some(isListNode)) return 'list';
  if (examples.some(isTreeNode)) return 'tree';
  if (examples.some((v) => Array.isArray(v) && v.some(isListNode))) return 'lists';
  return examples.every((v) => typeof v === 'string') ? 'text' : 'plain';
}

/** False for inputs that can't be typed as a simple array: graphs, cycles and random pointers. */
export function canType(examples: Value[]): boolean {
  return !examples.some((v) => isGraphNode(v) || (isListNode(v) && (listNodes(v).cycleTo !== undefined || 'random' in (v as Obj))));
}

/** A value as text you can edit. Nested arrays get one row per inner array. */
export function inputText(v: Value, examples: Value[]): string {
  const form = formOf(examples);
  const items = (head: Value) => listNodes(head).nodes.map((n) => n.val);
  if (form === 'list') return write(items(v));
  if (form === 'lists') return write((v as Value[]).map(items));
  if (form === 'tree') return write(treeLevelOrder(v));
  return nestedLines(write(v));
}

function write(v: Value): string {
  return Array.isArray(v) ? `[${v.map(write).join(', ')}]` : JSON.stringify(v);
}

const HINTS: Record<string, string> = {
  num: 'a number, like 7',
  str: 'text in quotes, like "abc"',
  bool: 'true or false',
  null: 'null',
  array: 'a list in square brackets, like [1, 2, 3]',
};

/** Turns the text of one argument into its value. Throws an Error with a message for the user. */
export function parseInput(text: string, name: string, examples: Value[]): Value {
  let s = text.trim();
  if (s.length > MAX_ITEMS * 20) throw new Error(`${name} is too long.`);
  const form = formOf(examples);
  // "heights = [1, 2]" works too.
  const named = new RegExp(`^${name}\\s*=\\s*(?=["'[\\d-])`).exec(s);
  if (named) s = s.slice(named[0].length);
  // Quotes are optional when the argument is always text.
  if (form === 'text' && !/^(".*"|'.*')$/s.test(s)) return checkSize(s, examples, name);
  if (!s) throw new Error(`${name} is empty.`);

  const v = read(s, form !== 'text' && examples.every((e) => e === null || typeof e === 'object'));
  if (v === undefined) throw new Error(`${name} could not be read. Check the brackets, commas and quotes.`);
  checkSize(v, examples, name);
  if (form === 'plain' || form === 'text') {
    check(v, examples, name);
    return v;
  }

  if (!Array.isArray(v)) throw new Error(`${name} must be ${HINTS.array}.`);
  const values = examples.flatMap((e): Value[] =>
    form === 'tree' ? [...treeLevelOrder(e), null] : form === 'list' ? listNodes(e).nodes.map((n) => n.val) : [(e as Value[]).flatMap((h) => listNodes(h).nodes.map((n) => n.val))],
  );
  v.forEach((x) => check(x, values, name));
  if (form === 'tree') {
    if (v.length > 0 && v[0] === null) throw new Error(`${name}: the first value is the root, so it can't be null.`);
    return tree(v) as Value;
  }
  return (form === 'list' ? list(v) : v.map((x) => list(x as Value[]))) as Value;
}

/** Reads JSON. Also accepts single quotes, Python's True / False / None, a comma at the end, and a list without brackets. */
function read(s: string, wantsList: boolean): Value {
  const tries = [s];
  // Python's words change only outside the quotes.
  const words = s.replace(/("(?:[^"\\]|\\.)*")|'((?:[^'\\]|\\.)*)'|[^"']+/g, (part, double?: string, single?: string) => {
    if (double !== undefined) return part;
    if (single !== undefined) return JSON.stringify(single);
    return part
      .replace(/\bTrue\b/g, 'true')
      .replace(/\bFalse\b/g, 'false')
      .replace(/\bNone\b/g, 'null');
  });
  const loose = words.replace(/,\s*$/, '').replace(/,(\s*\])/g, '$1');
  tries.push(loose);
  if (wantsList && !s.startsWith('[')) tries.unshift(`[${loose}]`);
  for (const t of tries) {
    try {
      const v = JSON.parse(t) as Value;
      if (!(v !== null && typeof v === 'object' && !Array.isArray(v))) return v;
    } catch {
      // Try the next form.
    }
  }
  return undefined;
}

const flat = (v: Value): Value[] => (Array.isArray(v) ? v.flatMap(flat) : [v]);

/** Throws when a value is too big. A big number can mean a huge array or a very long loop. The examples may go higher. */
function checkSize(v: Value, examples: Value[], name: string): Value {
  const all = flat(v);
  if (all.length > MAX_ITEMS) throw new Error(`${name} has too many values. The most is ${MAX_ITEMS}.`);
  if (all.some((x) => typeof x === 'string' && x.length > MAX_CHARS)) throw new Error(`${name} is too long. The most is ${MAX_CHARS} characters.`);
  const sizes = (values: Value[]) => values.map((x) => (typeof x === 'number' ? Math.abs(x) : 0));
  const most = Math.max(MAX_NUMBER, ...sizes(examples.flatMap(flat)));
  if (sizes(all).some((x) => x > most)) throw new Error(`${name} has a number that is too big. The most is ${most.toLocaleString('en-US')}.`);
  return v;
}

/** Throws when a value has another type than the same place in the examples. */
function check(v: Value, examples: Value[], name: string) {
  const kinds = [...new Set(examples.map(kindOf))];
  if (kinds.length > 0 && !kinds.includes(kindOf(v))) {
    const hints = kinds.map((k) => HINTS[k]).filter(Boolean);
    throw new Error(`${name}: ${write(v)} should be ${hints.join(' or ')}.`);
  }
  if (Array.isArray(v)) {
    const inner = examples.filter(Array.isArray).flat() as Value[];
    v.forEach((x) => check(x, inner, name));
  }
}
