/**
 * A small JavaScript tokenizer for syntax colors and hover.
 * It works line by line, so each token belongs to exactly one line.
 */

export type TokType =
  | 'keyword'
  | 'type'
  | 'constant'
  | 'func'
  | 'ident'
  | 'prop'
  | 'number'
  | 'string'
  | 'comment'
  | 'punct'
  | 'space';

export interface CodeToken {
  type: TokType;
  text: string;
  /** The expression to show on hover, e.g. "nums[i - 1]", "nums.length" or "seen.has(num)". */
  hover?: string;
  /** Set when hover indexes into a value: the value itself, e.g. "nums" for "nums[i - 1]". */
  base?: string;
}

const KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'return', 'break', 'continue', 'switch', 'case', 'default',
  'const', 'let', 'var', 'function', 'of', 'in', 'new', 'typeof', 'instanceof', 'delete', 'void',
  'class', 'extends', 'this', 'super', 'throw', 'try', 'catch', 'finally', 'yield', 'async', 'await',
  'static', 'import', 'export',
]);

/** Built-in objects, colored like types. */
const TYPES = new Set([
  'Set', 'Map', 'Array', 'Object', 'Number', 'String', 'Boolean', 'Math', 'JSON', 'Symbol', 'BigInt',
  'WeakMap', 'WeakSet', 'Infinity', 'NaN',
]);

const CONSTANTS = new Set(['true', 'false', 'null', 'undefined']);

function tokenizeLine(line: string, state: { inBlock: boolean }): CodeToken[] {
  const toks: CodeToken[] = [];
  const push = (type: TokType, text: string) => toks.push({ type, text });

  let i = 0;
  while (i < line.length) {
    if (state.inBlock) {
      const end = line.indexOf('*/', i);
      if (end === -1) {
        push('comment', line.slice(i));
        break;
      }
      push('comment', line.slice(i, end + 2));
      i = end + 2;
      state.inBlock = false;
      continue;
    }
    const rest = line.slice(i);
    let m: RegExpExecArray | null;
    if (rest.startsWith('//')) {
      push('comment', rest);
      break;
    }
    if (rest.startsWith('/*')) {
      state.inBlock = true;
      continue;
    }
    if ((m = /^\s+/.exec(rest))) {
      push('space', m[0]);
    } else if (
      (m = /^"(?:\\.|[^"\\])*"?/.exec(rest)) ||
      (m = /^'(?:\\.|[^'\\])*'?/.exec(rest)) ||
      (m = /^`(?:\\.|[^`\\])*`?/.exec(rest))
    ) {
      push('string', m[0]);
    } else if ((m = /^(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?n?)/.exec(rest))) {
      push('number', m[0]);
    } else if ((m = /^[A-Za-z_$][\w$]*/.exec(rest))) {
      const w = m[0];
      const prev = [...toks].reverse().find((t) => t.type !== 'space');
      const isProp = prev?.text === '.' || prev?.text === '?.';
      const isCall = /^\s*\(/.test(rest.slice(w.length));
      const type: TokType = isCall
        ? 'func'
        : isProp
          ? 'prop'
          : KEYWORDS.has(w)
            ? 'keyword'
            : TYPES.has(w)
              ? 'type'
              : CONSTANTS.has(w)
                ? 'constant'
                : 'ident';
      push(type, w);
    } else {
      m = /^(?:\?\.|=>|===|!==|==|!=|<=|>=|&&|\|\||\?\?|\+\+|--|.)/.exec(rest)!;
      push('punct', m[0]);
    }
    i += m[0].length;
  }
  return toks;
}

/** Index of the token that closes the bracket opened at `from` ("(" or "["), or -1. */
function matching(toks: CodeToken[], from: number): number {
  const openText = toks[from].text;
  const closeText = openText === '(' ? ')' : ']';
  let depth = 0;
  for (let e = from; e < toks.length; e++) {
    if (toks[e].text === openText) depth++;
    if (toks[e].text === closeText && --depth === 0) return e;
  }
  return -1;
}

const join = (toks: CodeToken[], a: number, b: number) =>
  toks
    .slice(a, b + 1)
    .map((x) => x.text)
    .join('');

/** Next index after k that is not a space. */
function nextReal(toks: CodeToken[], k: number) {
  let j = k + 1;
  while (j < toks.length && toks[j].type === 'space') j++;
  return j;
}

/**
 * Gives variables, properties and method calls a hover expression:
 * "nums" in "nums[i - 1]" hovers as "nums[i - 1]", "length" in "nums.length" as "nums.length",
 * "has" in "seen.has(num)" as "seen.has(num)".
 * `freeCalls` are plain functions that may run on hover, like Python's len.
 */
export function addHover(toks: CodeToken[], freeCalls: ReadonlySet<string> = new Set()) {
  /** Hover of the expression that ends at token k, so a following ".x" can extend it. */
  const chain = new Map<number, string>();
  toks.forEach((t, k) => {
    let expr: string | undefined;
    let end = k;
    if (t.type === 'ident' || t.text === 'this') {
      expr = t.text;
    } else if (t.type === 'prop' || t.type === 'func') {
      // Find "<chain>." right before this name.
      let p = k - 1;
      while (p >= 0 && toks[p].type === 'space') p--;
      const dot = toks[p]?.text;
      if (dot === '.' || dot === '?.') {
        let q = p - 1;
        while (q >= 0 && toks[q].type === 'space') q--;
        const before = chain.get(q);
        if (before) expr = `${before}${dot}${t.text}`;
      } else if (t.type === 'func' && freeCalls.has(t.text)) {
        expr = t.text;
      }
      if (expr && t.type === 'func') {
        const j = nextReal(toks, k);
        const e = toks[j]?.text === '(' ? matching(toks, j) : -1;
        if (e === -1) return;
        expr = expr + join(toks, j, e);
        end = e;
      }
    }
    if (!expr) return;
    t.hover = expr;
    chain.set(end, expr);
    // Indexing: nums[i - 1] hovers as the element. base keeps the whole value for context.
    const j = nextReal(toks, end);
    if (toks[j]?.text === '[') {
      const e = matching(toks, j);
      if (e !== -1) {
        t.base = expr;
        t.hover = expr + join(toks, j, e);
        chain.set(e, t.hover);
      }
    }
  });
}

export function tokenizeJs(code: string): CodeToken[][] {
  const state = { inBlock: false };
  return code.split('\n').map((line) => {
    const toks = tokenizeLine(line, state);
    addHover(toks);
    return toks;
  });
}
