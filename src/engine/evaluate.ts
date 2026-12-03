import type { Value } from '../types/trace';

/**
 * A tiny evaluator for C-like expressions such as "nums[i - 1]" or
 * "nums[i] == nums[i - 1]". It reads variable values from Step.vars.
 * The debugger uses it for hover, the Watch panel and the Iterations table.
 *
 * Supported: integers, true/false, char literals like 'a', variables, indexing a[b],
 * unary ! and -, * / %, + -, < <= > >=, == !=, &&, ||, parentheses.
 *
 * A C char is a one-letter string in Step.vars, e.g. "r". Like in C, arithmetic
 * uses its character code, so "s[i] - 'a'" gives 17 when s[i] is "r".
 */

export type EvalErrorKind = 'syntax' | 'not-in-scope' | 'out-of-bounds' | 'type';

export type EvalResult =
  | { ok: true; value: Value }
  | { ok: false; kind: EvalErrorKind; message: string };

class EvalError extends Error {
  readonly kind: EvalErrorKind;
  constructor(kind: EvalErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

type Token = { t: 'num'; v: number } | { t: 'chr'; v: string } | { t: 'id'; v: string } | { t: 'op'; v: string };

type Node =
  | { k: 'num'; v: number }
  | { k: 'bool'; v: boolean }
  | { k: 'chr'; v: string }
  | { k: 'id'; name: string }
  | { k: 'index'; obj: Node; idx: Node }
  | { k: 'unary'; op: string; arg: Node }
  | { k: 'bin'; op: string; l: Node; r: Node };

// Two-character operators come first, so "==" wins over "=".
const OPS = ['==', '!=', '<=', '>=', '&&', '||', '<', '>', '+', '-', '*', '/', '%', '!', '(', ')', '[', ']'];

const PREC: Record<string, number> = {
  '||': 1,
  '&&': 2,
  '==': 3,
  '!=': 3,
  '<': 4,
  '<=': 4,
  '>': 4,
  '>=': 4,
  '+': 5,
  '-': 5,
  '*': 6,
  '/': 6,
  '%': 6,
};

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9]/.test(src[j])) j++;
      out.push({ t: 'num', v: Number(src.slice(i, j)) });
      i = j;
      continue;
    }
    if (c === "'") {
      // A char literal: 'a'. Escapes like '\n' are not supported.
      if (src[i + 1] === undefined || src[i + 2] !== "'") {
        throw new EvalError('syntax', "A char literal holds one character, like 'a'");
      }
      out.push({ t: 'chr', v: src[i + 1] });
      i += 3;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /\w/.test(src[j])) j++;
      out.push({ t: 'id', v: src.slice(i, j) });
      i = j;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new EvalError('syntax', `Unexpected character "${c}"`);
    out.push({ t: 'op', v: op });
    i += op.length;
  }
  return out;
}

function parse(src: string): Node {
  const toks = tokenize(src);
  let p = 0;
  const isOp = (v: string) => {
    const tk = toks[p];
    return tk !== undefined && tk.t === 'op' && tk.v === v;
  };
  const expect = (v: string) => {
    if (!isOp(v)) throw new EvalError('syntax', `Expected "${v}"`);
    p++;
  };

  function primary(): Node {
    const tk = toks[p++];
    if (!tk) throw new EvalError('syntax', 'Unexpected end of expression');
    let node: Node;
    if (tk.t === 'num') node = { k: 'num', v: tk.v };
    else if (tk.t === 'chr') node = { k: 'chr', v: tk.v };
    else if (tk.t === 'id') {
      if (tk.v === 'true' || tk.v === 'false') node = { k: 'bool', v: tk.v === 'true' };
      else node = { k: 'id', name: tk.v };
    } else if (tk.v === '(') {
      node = expr(1);
      expect(')');
    } else if (tk.v === '!' || tk.v === '-') {
      return { k: 'unary', op: tk.v, arg: primary() };
    } else throw new EvalError('syntax', `Unexpected "${tk.v}"`);

    while (isOp('[')) {
      p++;
      const idx = expr(1);
      expect(']');
      node = { k: 'index', obj: node, idx };
    }
    return node;
  }

  function expr(minPrec: number): Node {
    let left = primary();
    for (;;) {
      const tk = toks[p];
      if (!tk || tk.t !== 'op') break;
      const prec = PREC[tk.v];
      if (prec === undefined || prec < minPrec) break;
      p++;
      const right = expr(prec + 1);
      left = { k: 'bin', op: tk.v, l: left, r: right };
    }
    return left;
  }

  const node = expr(1);
  if (p < toks.length) throw new EvalError('syntax', `Unexpected "${String(toks[p].v)}"`);
  return node;
}

function toNumber(v: Value): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === null) return 0;
  // A C char: arithmetic and comparisons use its character code.
  if (typeof v === 'string' && v.length === 1) return v.charCodeAt(0);
  throw new EvalError('type', 'Not a number');
}

const truthy = (v: Value) => toNumber(v) !== 0;

function equal(a: Value, b: Value): boolean {
  if (typeof a === 'string' && typeof b === 'string') return a === b;
  if ((typeof a === 'string' && a.length !== 1) || (typeof b === 'string' && b.length !== 1)) return false;
  return toNumber(a) === toNumber(b);
}

function run(node: Node, vars: Record<string, Value>): Value {
  switch (node.k) {
    case 'num':
    case 'bool':
    case 'chr':
      return node.v;
    case 'id':
      if (!Object.prototype.hasOwnProperty.call(vars, node.name)) {
        throw new EvalError('not-in-scope', `${node.name} is not in scope`);
      }
      return vars[node.name];
    case 'index': {
      const obj = run(node.obj, vars);
      const idx = run(node.idx, vars);
      if (!Array.isArray(obj)) throw new EvalError('type', 'Only arrays can be indexed');
      if (typeof idx !== 'number' || !Number.isInteger(idx)) throw new EvalError('type', 'Index must be an integer');
      if (idx < 0 || idx >= obj.length) {
        throw new EvalError('out-of-bounds', `Index ${idx} is out of bounds (size ${obj.length})`);
      }
      return obj[idx];
    }
    case 'unary': {
      const v = run(node.arg, vars);
      return node.op === '!' ? !truthy(v) : -toNumber(v);
    }
    case 'bin': {
      if (node.op === '&&') return truthy(run(node.l, vars)) && truthy(run(node.r, vars));
      if (node.op === '||') return truthy(run(node.l, vars)) || truthy(run(node.r, vars));
      const a = run(node.l, vars);
      const b = run(node.r, vars);
      switch (node.op) {
        case '==':
          return equal(a, b);
        case '!=':
          return !equal(a, b);
      }
      const x = toNumber(a);
      const y = toNumber(b);
      switch (node.op) {
        case '<':
          return x < y;
        case '<=':
          return x <= y;
        case '>':
          return x > y;
        case '>=':
          return x >= y;
        case '+':
          return x + y;
        case '-':
          return x - y;
        case '*':
          return x * y;
        case '/':
          if (y === 0) throw new EvalError('type', 'Division by zero');
          // C integer division truncates toward zero.
          return Number.isInteger(x) && Number.isInteger(y) ? Math.trunc(x / y) : x / y;
        case '%':
          if (y === 0) throw new EvalError('type', 'Division by zero');
          return x % y;
      }
      throw new EvalError('syntax', `Unknown operator ${node.op}`);
    }
  }
}

const cache = new Map<string, Node>();

function parseCached(src: string): Node {
  let node = cache.get(src);
  if (!node) {
    node = parse(src);
    cache.set(src, node);
  }
  return node;
}

/** Evaluate an expression against the variables of one step. Never throws. */
export function evalExpr(src: string, vars: Record<string, Value>): EvalResult {
  try {
    return { ok: true, value: run(parseCached(src), vars) };
  } catch (e) {
    if (e instanceof EvalError) return { ok: false, kind: e.kind, message: e.message };
    throw e;
  }
}

/** Returns an error message if the expression cannot be parsed, or null if it is fine. */
export function syntaxError(src: string): string | null {
  try {
    parseCached(src);
    return null;
  } catch (e) {
    if (e instanceof EvalError) return e.message;
    throw e;
  }
}
