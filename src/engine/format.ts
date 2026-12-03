import type { Value } from '../types/trace';

export type ValueKind = 'num' | 'str' | 'bool' | 'null' | 'array' | 'object';

export function kindOf(v: Value): ValueKind {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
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

export function formatValue(v: Value): string {
  if (v === null) return 'NULL';
  if (Array.isArray(v)) return `[${v.map(formatValue).join(', ')}]`;
  // A one-letter string is a C char, so it prints like C: 'a'. Longer strings print as "text".
  if (typeof v === 'string') return v.length === 1 ? `'${v}'` : JSON.stringify(v);
  if (typeof v === 'object') {
    return `{${Object.entries(v)
      .map(([k, x]) => `${k}: ${formatValue(x)}`)
      .join(', ')}}`;
  }
  return String(v);
}

export function sameValue(a: Value | undefined, b: Value | undefined): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Children of an array or object, for expandable tree rows. */
export function childEntries(v: Value): [string, Value][] {
  if (Array.isArray(v)) return v.map((x, i) => [String(i), x]);
  if (v !== null && typeof v === 'object') return Object.entries(v);
  return [];
}

export const cls = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
