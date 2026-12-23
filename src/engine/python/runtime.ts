import type { PyodideInterface } from 'pyodide';
import type { Value } from '../../types/trace';
import type { EvalResult } from '../evaluate';
import { MAX_STEPS, type RawStep, type Site, type TraceResult } from '../tracer';
import { decoder, encode, type Encoded, type HeapNode } from './codec';

/**
 * Real Python (Pyodide: CPython built for the browser) with our tracer loaded into it.
 * browser.ts and node.ts start it. After that every call here is synchronous.
 */

/** What the recorder needs to know about the code, next to the steps. */
export interface PythonTrace extends TraceResult {
  params: string[];
  startLine: number;
  sites: Site[];
  /** Set when the code can't be parsed or has no such function. Then there are no steps. */
  setupError?: string;
}

interface RunReply {
  setupError?: string;
  run: number;
  params: string[];
  startLine: number;
  sites: Site[];
  steps: (Omit<RawStep, 'vars'> & { heap: HeapNode[]; vars: Record<string, Encoded> })[];
  returned: { heap: HeapNode[]; value: Encoded };
  error: string | null;
}

type EvalReply = { value: Encoded; heap: HeapNode[]; kind?: undefined } | { kind: 'syntax' | 'not-in-scope' | 'error'; message: string };

/**
 * Environment variables for Python. By default Python orders a set of strings differently on every start.
 * A fixed seed keeps each run the same every time you open the app.
 */
export const PYTHON_ENV = { PYTHONHASHSEED: '0' };

export interface PythonRuntime {
  version: string;
  trace(code: string, functionName: string, args: Value[]): PythonTrace;
  evalExpr(src: string, vars: Record<string, Value>): EvalResult;
  syntaxError(src: string): string | null;
}

export function createPythonRuntime(api: PyodideInterface, tracerSource: string): PythonRuntime {
  const scope = api.globals.get('dict')();
  scope.set('__name__', 'algo_tracer');
  api.runPython(tracerSource, { globals: scope, filename: 'tracer.py' });
  const run = scope.get('run') as (code: string, fn: string, args: string, max: number) => string;
  const evaluate = scope.get('evaluate') as (run: number, step: number, src: string) => string;
  const syntax = scope.get('syntax_error') as (src: string) => string | undefined;

  /** Which recorded Python step a vars object came from. Python keeps its own copy of the real values. */
  const origin = new WeakMap<object, { run: number; step: number; cache: Map<string, EvalResult> }>();

  return {
    version: api.runPython('import platform; platform.python_version()') as string,

    trace(code, functionName, args) {
      const reply = JSON.parse(run(code, functionName, encode(args), MAX_STEPS)) as RunReply;
      if (reply.setupError) {
        return { setupError: reply.setupError, steps: [], params: [], startLine: 1, sites: [] };
      }
      const steps = reply.steps.map(({ heap, vars, ...rest }, step): RawStep => {
        const read = decoder(heap);
        const values = Object.fromEntries(Object.entries(vars).map(([k, x]) => [k, read(x)]));
        origin.set(values, { run: reply.run, step, cache: new Map() });
        return { ...rest, vars: values };
      });
      return {
        steps,
        params: reply.params,
        startLine: reply.startLine,
        sites: reply.sites,
        returned: decoder(reply.returned.heap)(reply.returned.value),
        error: reply.error ?? undefined,
      };
    },

    evalExpr(src, vars) {
      const from = origin.get(vars);
      if (!from) return { ok: false, kind: 'not-in-scope', message: 'No Python values at this step' };
      let result = from.cache.get(src);
      if (!result) {
        const reply = JSON.parse(evaluate(from.run, from.step, src)) as EvalReply;
        result = reply.kind
          ? { ok: false, kind: reply.kind, message: reply.message }
          : { ok: true, value: decoder(reply.heap)(reply.value) };
        from.cache.set(src, result);
      }
      return result;
    },

    syntaxError(src) {
      return src.trim() ? (syntax(src) ?? null) : 'Empty expression';
    },
  };
}

// ─────────────────────────────── The one shared runtime ───────────────────────────────

export type PythonStatus = { state: 'idle' | 'loading' | 'ready' } | { state: 'error'; message: string };

let runtime: PythonRuntime | undefined;
let status: PythonStatus = { state: 'idle' };
let pending: Promise<void> | undefined;
const listeners = new Set<() => void>();

function setStatus(next: PythonStatus) {
  status = next;
  listeners.forEach((fn) => fn());
}

/** Starts Python once. After a failure, the next call tries again. Never rejects: read pythonStatus(). */
export function startPython(load: () => Promise<PythonRuntime>): Promise<void> {
  if (pending && status.state !== 'error') return pending;
  setStatus({ state: 'loading' });
  pending = load().then(
    (r) => {
      runtime = r;
      setStatus({ state: 'ready' });
    },
    (e: unknown) => setStatus({ state: 'error', message: e instanceof Error ? e.message : String(e) }),
  );
  return pending;
}

/** The running Python, or undefined while it is not ready. */
export const getPython = () => runtime;
export const pythonStatus = () => status;
export function onPythonStatus(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
