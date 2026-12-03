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

/** Formats a value the way Chrome's console shows it: [1, 2], Set(2) {1, 2}, Map(1) {"a" => 1}. */
export function formatValue(v: Value): string {
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  if (Array.isArray(v)) return `[${v.map(formatValue).join(', ')}]`;
  if (v instanceof Set) return `Set(${v.size}) {${[...v].map(formatValue).join(', ')}}`;
  if (v instanceof Map) {
    return `Map(${v.size}) {${[...v].map(([k, x]) => `${formatValue(k)} => ${formatValue(x)}`).join(', ')}}`;
  }
  if (typeof v === 'string') return JSON.stringify(v);
  if (Object.is(v, -0)) return '-0'; // like Chrome: -1 * 0 is -0 in JavaScript
  if (typeof v === 'object') {
    return `{${Object.entries(v)
      .map(([k, x]) => `${k}: ${formatValue(x)}`)
      .join(', ')}}`;
  }
  return String(v);
}

/** Deep equality for values: arrays, objects, Sets and Maps compare by content. */
export function sameValue(a: Value, b: Value): boolean {
  // -0 === 0 in JavaScript, so a returned -0 matches an expected 0.
  if (Object.is(a, b) || (typeof a === 'number' && a === b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => sameValue(x, b[i]));
  }
  if (a instanceof Set || b instanceof Set) {
    return a instanceof Set && b instanceof Set && a.size === b.size && [...a].every((x) => [...b].some((y) => sameValue(x, y)));
  }
  if (a instanceof Map || b instanceof Map) {
    return (
      a instanceof Map && b instanceof Map && a.size === b.size && [...a].every(([k, x]) => b.has(k) && sameValue(x, b.get(k)))
    );
  }
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => k in b && sameValue(a[k], (b as Record<string, Value>)[k]));
}

/** Children of an array, Set, Map or object, for expandable tree rows. */
export function childEntries(v: Value): [string, Value][] {
  if (Array.isArray(v)) return v.map((x, i) => [String(i), x]);
  if (v instanceof Set) return [...v].map((x, i) => [String(i), x]);
  if (v instanceof Map) return [...v].map(([k, x]) => [formatValue(k), x]);
  if (v !== null && typeof v === 'object') return Object.entries(v);
  return [];
}

export const cls = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
