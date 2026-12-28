import type { Value } from '../types/trace';
import { snapshot, solutionFunctions, StepLimit } from './tracer';

/**
 * Evaluates a JavaScript expression, such as "nums[i - 1]" or "seen.has(num)", against
 * the variables of one step. The debugger uses it for hover, the Watch panel and the
 * Iterations table.
 *
 * It is real JavaScript. Each evaluation gets a fresh copy of the variables, so an
 * expression like "nums.sort()" can't change the recorded steps.
 * Names that are not variables of the step resolve to the solution's own functions (isAlnum…) or the usual
 * globals (Math, Set, JSON…), or else count as "not in scope".
 */

export type EvalErrorKind = 'syntax' | 'not-in-scope' | 'error';

export type EvalResult = { ok: true; value: Value } | { ok: false; kind: EvalErrorKind; message: string };

/** Globals an expression may use. Any other unknown name counts as "not in scope". */
const GLOBALS = new Set([
  'Math', 'JSON', 'Number', 'String', 'Boolean', 'Array', 'Object', 'Set', 'Map', 'Infinity', 'NaN',
  'undefined', 'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'BigInt', 'Symbol',
]);

class NotInScope extends Error {}

type Compiled = (this: Value, scope: object) => unknown;
const cache = new Map<string, Compiled | SyntaxError>();

function compile(src: string): Compiled {
  let fn = cache.get(src);
  if (!fn) {
    try {
      // `with` makes the step's variables look like local names. A newline before ")" keeps a
      // trailing // comment in the expression from swallowing it.
      fn = new Function('__scope', `with (__scope) { return (${src}\n); }`) as Compiled;
    } catch (e) {
      fn = e instanceof SyntaxError ? e : new SyntaxError(String(e));
    }
    cache.set(src, fn);
  }
  if (fn instanceof SyntaxError) throw fn;
  return fn;
}

/** A scope object for `with`: step variables first, then the solution's functions and the allowed globals, else "not in scope". */
function scopeFor(vars: Record<string, Value>): object {
  const own = new Map<string, Value>();
  for (const [k, v] of Object.entries(vars)) own.set(k, snapshot(v));
  let functions: Record<string, () => unknown> | undefined;
  return new Proxy(
    {},
    {
      has: (_, key) => typeof key === 'string' && !GLOBALS.has(key),
      get: (_, key) => {
        if (typeof key !== 'string') return undefined;
        if (own.has(key)) return own.get(key);
        functions ??= solutionFunctions(vars);
        if (Object.hasOwn(functions, key)) return functions[key]();
        throw new NotInScope(`${key} is not in scope`);
      },
      set: (_, key) => {
        if (typeof key === 'string' && own.has(key)) return true; // assignments only change the copy
        throw new NotInScope(`${String(key)} is not in scope`);
      },
    },
  );
}

/** In a method, `this` is a variable of the step. It is copied, like every other variable. */
function thisOf(src: string, vars: Record<string, Value>): Value {
  if (Object.hasOwn(vars, 'this')) return snapshot(vars.this);
  if (/\bthis\b/.test(src)) throw new NotInScope('this is not in scope');
  return undefined;
}

/** Evaluate an expression against the variables of one step. Never throws. */
export function evalExpr(src: string, vars: Record<string, Value>): EvalResult {
  try {
    return { ok: true, value: snapshot(compile(src).call(thisOf(src, vars), scopeFor(vars))) };
  } catch (e) {
    if (e instanceof NotInScope) return { ok: false, kind: 'not-in-scope', message: e.message };
    if (e instanceof SyntaxError) return { ok: false, kind: 'syntax', message: e.message };
    if (e instanceof StepLimit) return { ok: false, kind: 'error', message: e.message };
    return { ok: false, kind: 'error', message: `${(e as Error)?.name ?? 'Error'}: ${(e as Error)?.message ?? String(e)}` };
  }
}

/** Returns an error message if the expression cannot be parsed, or null if it is fine. */
export function syntaxError(src: string): string | null {
  if (!src.trim()) return 'Empty expression';
  try {
    compile(src);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
