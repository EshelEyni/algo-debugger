import { addHover, type CodeToken, type TokType } from '../js-tokens';

/** A small Python tokenizer for syntax colors and hover. Like js-tokens.ts, each token belongs to one line. */

const KEYWORDS = new Set([
  'if', 'elif', 'else', 'for', 'while', 'return', 'break', 'continue', 'pass', 'def', 'class', 'lambda',
  'in', 'is', 'not', 'and', 'or', 'del', 'global', 'nonlocal', 'import', 'from', 'as', 'with', 'try',
  'except', 'finally', 'raise', 'assert', 'yield', 'async', 'await',
]);
const TYPES = new Set([
  'int', 'float', 'str', 'bool', 'list', 'dict', 'set', 'tuple', 'frozenset', 'object', 'type',
  'List', 'Dict', 'Set', 'Tuple', 'Optional', 'Any', 'Counter', 'defaultdict', 'deque', 'ListNode', 'TreeNode',
]);
const CONSTANTS = new Set(['True', 'False', 'None']);
/** Built-in functions that are safe and useful to run on hover, e.g. len(nums). */
const HOVER_CALLS = new Set(['len', 'abs', 'min', 'max', 'sum', 'sorted', 'ord', 'chr']);

const STRING_PREFIX = '(?:[rRbBuUfF]{1,2})?';
const TRIPLE = new RegExp(`^${STRING_PREFIX}("""|''')`);
const STRING = new RegExp(`^${STRING_PREFIX}(?:"(?:\\\\.|[^"\\\\])*"?|'(?:\\\\.|[^'\\\\])*'?)`);

function tokenizeLine(line: string, state: { quote: string | null }): CodeToken[] {
  const toks: CodeToken[] = [];
  let i = 0;
  const push = (type: TokType, text: string) => {
    toks.push({ type, text });
    i += text.length;
  };
  /** Text up to the closing triple quote, or the rest of the line. */
  const untilQuote = (from: number) => {
    const end = line.indexOf(state.quote!, from);
    if (end === -1) return line.slice(i);
    const text = line.slice(i, end + 3);
    state.quote = null;
    return text;
  };

  while (i < line.length) {
    if (state.quote) {
      push('string', untilQuote(i));
      continue;
    }
    const rest = line.slice(i);
    let m: RegExpExecArray | null;
    if (rest[0] === '#') {
      push('comment', rest);
    } else if ((m = /^\s+/.exec(rest))) {
      push('space', m[0]);
    } else if ((m = TRIPLE.exec(rest))) {
      state.quote = m[1];
      push('string', untilQuote(i + m[0].length));
    } else if ((m = STRING.exec(rest))) {
      push('string', m[0]);
    } else if ((m = /^(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)/.exec(rest))) {
      push('number', m[0]);
    } else if ((m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(rest))) {
      const w = m[0];
      const isProp = toks.filter((t) => t.type !== 'space').at(-1)?.text === '.';
      const isCall = /^\s*\(/.test(rest.slice(w.length));
      const type: TokType = isProp
        ? isCall ? 'func' : 'prop'
        : KEYWORDS.has(w)
          ? 'keyword'
          : CONSTANTS.has(w)
            ? 'constant'
            : TYPES.has(w)
              ? 'type'
              : isCall
                ? 'func'
                : 'ident';
      push(type, w);
    } else {
      push('punct', /^(?:\*\*|\/\/|->|:=|==|!=|<=|>=|<<|>>|[+\-*/%&|^]=|.)/u.exec(rest)![0]);
    }
  }
  return toks;
}

export function tokenizePython(code: string): CodeToken[][] {
  const state = { quote: null as string | null };
  return code.split('\n').map((line) => {
    const toks = tokenizeLine(line, state);
    addHover(toks, HOVER_CALLS);
    return toks;
  });
}
