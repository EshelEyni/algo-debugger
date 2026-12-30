import type { ArrayVisual, CellState, SolutionSource, StepContext, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';

/*
 * Encode and Decode Strings (NeetCode 150 · Arrays & Hashing)
 * The problem has two functions, encode and decode. The app steps one function per solution tab,
 * so each function is its own tab. Both use the same format: each string is written as
 * its length, a '#', then the string itself. ["Hello", "World"] → "5#Hello5#World".
 *
 * The length comes first, so a '#' inside a string can't confuse decode:
 * decode reads the number up to the first '#', then takes exactly that many characters.
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const LISTS: { name: string; strs: string[] }[] = [
  { name: 'Example 1', strs: ['Hello', 'World'] },
  { name: 'Example 2', strs: [''] },
  { name: "A '#' inside a string", strs: ['a#b', '12'] },
];
const encoded = (strs: string[]) => strs.map((s) => `${s.length}#${s}`).join('');

const cells = (list: [number, CellState][]) => [...new Map(list)].map(([index, state]) => ({ index, state }));
const upTo = (n: number, state: CellState): [number, CellState][] => Array.from({ length: Math.max(n, 0) }, (_, k) => [k, state]);
const range = (from: number, to: number, state: CellState): [number, CellState][] =>
  Array.from({ length: Math.max(to - from, 0) }, (_, k) => [from + k, state]);

/** Where the last "<length>#<string>" piece of an encoded string starts, or -1 if it is empty. */
function lastPieceStart(res: string): number {
  let start = -1;
  for (let i = 0; i < res.length; ) {
    const hash = res.indexOf('#', i);
    if (hash < 0) break;
    start = i;
    i = hash + 1 + Number(res.slice(i, hash));
  }
  return start;
}

function returnedMessage(ctx: StepContext): Visual['message'] {
  return { text: `Returned ${JSON.stringify(ctx.returned)}`, tone: 'success' };
}

// ════════════════════════════ Solution 1: Encode ════════════════════════════
const encode: SolutionSource = {
  name: 'Encode',
  approach:
    'Write each string as its length, a "#", and then the string: "Hello" → "5#Hello". ' +
    'Join them all into one string. The length tells decode exactly where each string ends, ' +
    'so the strings may hold any character, even "#" or digits.',
  complexity: { time: 'O(m + n) for m characters in n strings', space: 'O(m + n) for the result' },
  functionName: 'encode',
  code: `function encode(strs) {
    let res = '';
    for (const s of strs) {
        res += s.length + '#' + s;
    }
    return res;
}`,
  python: {
    functionName: 'encode',
    code: `def encode(strs: list[str]) -> str:
    res = ""
    for s in strs:
        res += f"{len(s)}#{s}"
    return res`,
    lines: [1, 2, 3, 4, 6],
    watch: ['s', 'len(s)', 'res'],
    iterationColumns: ['s', 'len(s)', 'res'],
  },
  watch: ['s', 's.length', 'res'],
  iterationColumns: ['s', 's.length', 'res'],
  cases: LISTS.map((c) => ({ name: c.name, args: [c.strs], expected: encoded(c.strs) })),
  visualize(ctx) {
    const strs = ctx.vars.strs as string[];
    const list: ArrayVisual = { id: 'strs', label: 'strs', values: strs };
    if (ctx.loop?.line === 3) {
      const index = ctx.loop.index;
      list.pointers = [{ name: 's', index, color: 'blue' }];
      const marks = upTo(Math.min(index, strs.length), 'done');
      if (index < strs.length) marks.push([index, 'active']);
      list.cells = cells(marks);
      if (index < strs.length) list.lifted = [index];
    }
    const arrays = [list];
    const res = ctx.vars.res as string | undefined;
    if (res !== undefined) {
      const out: ArrayVisual = { id: 'res', label: 'res', values: res.split('') };
      // Color the newest piece ("5#Hello") at the end of res. Earlier pieces are done.
      const start = lastPieceStart(res);
      if (start >= 0) out.cells = cells([...upTo(start, 'done'), ...range(start, res.length, 'match')]);
      arrays.push(out);
    }
    const message = ctx.done ? returnedMessage(ctx) : undefined;
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════ Solution 2: Decode ════════════════════════════
const decode: SolutionSource = {
  name: 'Decode',
  approach:
    'Read the string from left to right. From i, move j forward to the next "#". ' +
    'The digits between i and j are the length. The string starts right after the "#" and has exactly that many characters. ' +
    'Cut it out, add it to the list, and jump i past it.',
  complexity: { time: 'O(m + n) for m characters in n strings', space: 'O(m + n) for the result' },
  functionName: 'decode',
  code: `function decode(str) {
    const res = [];
    let i = 0;
    while (i < str.length) {
        let j = i;
        while (str[j] !== '#') {
            j++;
        }
        const length = Number(str.slice(i, j));
        i = j + 1;
        j = i + length;
        res.push(str.slice(i, j));
        i = j;
    }
    return res;
}`,
  python: {
    functionName: 'decode',
    code: `def decode(s: str) -> list[str]:
    res = []
    i = 0
    while i < len(s):
        j = i
        while s[j] != "#":
            j += 1
        length = int(s[i:j])
        i = j + 1
        j = i + length
        res.append(s[i:j])
        i = j
    return res`,
    lines: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 15],
    vars: { s: 'str' },
    watch: ['s[j] if j < len(s) else None', 's[i:j]', 'length'],
    iterationColumns: ['i', 'length', 'res'],
  },
  watch: ['str[j]', 'str.slice(i, j)', 'length'],
  iterationColumns: ['i', 'length', 'res'],
  cases: LISTS.map((c) => ({ name: c.name, args: [encoded(c.strs)], expected: c.strs })),
  visualize(ctx) {
    const str = ctx.vars.str as string;
    const i = ctx.vars.i as number | undefined;
    const j = ctx.vars.j as number | undefined;
    const length = ctx.vars.length as number | undefined;
    const arr: ArrayVisual = { id: 'str', label: 'str', values: str.split(''), pointers: [] };
    let message: Visual['message'];
    if (i !== undefined) {
      arr.pointers!.push({ name: 'i', index: i, color: 'blue' });
      const marks = upTo(Math.min(i, str.length), 'done');
      if (j !== undefined) {
        arr.pointers!.push({ name: 'j', index: j, color: 'orange' });
        if (length === undefined) {
          // Looking for the '#': the digits read so far, and the char at j.
          marks.push(...range(i, j, 'compare'));
          if (j < str.length) marks.push([j, str[j] === '#' ? 'match' : 'compare']);
          arr.lifted = [j];
        } else if (ctx.line >= 12) {
          // The string being cut out: from i up to (not including) j.
          marks.push(...range(ctx.before.i as number, j, 'match'));
          message = { text: `Take ${length} char${length === 1 ? '' : 's'}: ${JSON.stringify(str.slice(i, j))}`, tone: 'info' };
        }
      }
      arr.cells = cells(marks);
    }
    const arrays = [arr];
    const res = ctx.vars.res as string[] | undefined;
    if (res) arrays.push({ id: 'res', label: 'res', values: res });
    if (ctx.line === 9 && j !== undefined && i !== undefined) {
      message = { text: `Length = ${str.slice(i, j)}`, tone: 'info' };
    }
    if (ctx.done) message = returnedMessage(ctx);
    return message ? { arrays, message } : { arrays };
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const encodeAndDecodeStrings = defineProblem({
  id: 'encode-and-decode-strings',
  title: 'Encode and Decode Strings',
  difficulty: 'Medium',
  category: 'Arrays & Hashing',
  url: 'https://neetcode.io/problems/string-encode-and-decode',
  description:
    'Design an algorithm to encode a list of strings to a single string. The encoded string is then decoded back to the ' +
    'original list of strings. Implement encode and decode. A string may hold any of the 256 ASCII characters. ' +
    'Here each function has its own tab: Encode turns the list into one string, and Decode turns it back.',
  solutions: [encode, decode],
});
