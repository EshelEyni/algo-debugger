/**
 * A small C tokenizer for syntax colors and hover.
 * It works line by line, so each token belongs to exactly one line.
 */

export type TokType =
  | 'keyword'
  | 'type'
  | 'constant'
  | 'func'
  | 'ident'
  | 'number'
  | 'string'
  | 'comment'
  | 'preproc'
  | 'punct'
  | 'space';

export interface CToken {
  type: TokType;
  text: string;
  /** Identifiers only: the expression to show on hover, e.g. "nums[i - 1]" or "i". */
  hover?: string;
  /** Identifiers followed by [..] only: the plain variable name, e.g. "nums". */
  base?: string;
}

const KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'return', 'break', 'continue', 'switch', 'case', 'default',
  'sizeof', 'static', 'const', 'struct', 'typedef', 'enum', 'union', 'goto', 'extern', 'volatile',
  'register', 'inline', 'restrict',
]);

const TYPES = new Set([
  'int', 'char', 'bool', 'void', 'long', 'short', 'unsigned', 'signed', 'float', 'double', 'size_t',
  'int8_t', 'int16_t', 'int32_t', 'int64_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t', 'FILE',
]);

const CONSTANTS = new Set(['true', 'false', 'NULL']);

function tokenizeLine(line: string, state: { inBlock: boolean }): CToken[] {
  const toks: CToken[] = [];
  const push = (type: TokType, text: string) => toks.push({ type, text });

  if (!state.inBlock && line.trimStart().startsWith('#')) {
    push('preproc', line);
    return toks;
  }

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
    } else if ((m = /^"(?:\\.|[^"\\])*"?/.exec(rest)) || (m = /^'(?:\\.|[^'\\])*'?/.exec(rest))) {
      push('string', m[0]);
    } else if ((m = /^(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)[uUlLfF]*/.exec(rest))) {
      push('number', m[0]);
    } else if ((m = /^[A-Za-z_]\w*/.exec(rest))) {
      const w = m[0];
      const type: TokType = KEYWORDS.has(w)
        ? 'keyword'
        : TYPES.has(w)
          ? 'type'
          : CONSTANTS.has(w)
            ? 'constant'
            : /^\s*\(/.test(rest.slice(w.length))
              ? 'func'
              : 'ident';
      push(type, w);
    } else {
      m = /^./.exec(rest)!;
      push('punct', m[0]);
    }
    i += m[0].length;
  }
  return toks;
}

/** Give each identifier its hover expression. "nums" in "nums[i - 1]" hovers as "nums[i - 1]". */
function addHover(toks: CToken[]) {
  toks.forEach((t, k) => {
    if (t.type !== 'ident') return;
    t.hover = t.text;
    let j = k + 1;
    while (j < toks.length && toks[j].type === 'space') j++;
    if (toks[j]?.text !== '[') return;
    let depth = 0;
    for (let e = j; e < toks.length; e++) {
      if (toks[e].text === '[') depth++;
      if (toks[e].text === ']' && --depth === 0) {
        t.hover = toks
          .slice(k, e + 1)
          .map((x) => x.text)
          .join('');
        t.base = t.text;
        return;
      }
    }
  });
}

export function tokenizeC(code: string): CToken[][] {
  const state = { inBlock: false };
  return code.split('\n').map((line) => {
    const toks = tokenizeLine(line, state);
    addHover(toks);
    return toks;
  });
}
