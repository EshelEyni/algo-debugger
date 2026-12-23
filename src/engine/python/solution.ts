import type { PythonSource, Solution, SolutionSource, StepContext, Value, Visual } from '../../types/trace';
import { buildCase, describeInput, errorStep } from '../runner';
import type { Instrumented } from '../tracer';
import { formatPython } from './format';
import type { PythonRuntime } from './runtime';

/**
 * Joins a solution with its Python version. The result is a complete SolutionSource, ready to run in Python.
 * What the Python version leaves out (name, test cases, complexity…) comes from the JavaScript solution.
 */
export function resolvePython(src: SolutionSource, py: PythonSource, js?: Pick<Instrumented, 'endLine' | 'scopes'>): SolutionSource {
  const { python: _python, note: _note, ...shared } = src;
  return {
    ...shared,
    approach: py.approach ?? src.approach,
    complexity: py.complexity ?? src.complexity,
    code: py.code,
    functionName: py.functionName,
    watch: py.watch,
    iterationColumns: py.iterationColumns,
    output: py.output ?? src.output,
    note: py.note,
    visualize: py.visualize ?? ((ctx) => inPython(src.visualize(asJavaScript(ctx, py, js)), ctx)),
  };
}

/** A "Returned true" message says "Returned True" for a Python run. */
function inPython(visual: Visual, ctx: StepContext): Visual {
  const message = visual.message;
  const js = [`Returned ${ctx.returned}`, `Returned ${JSON.stringify(ctx.returned)}`];
  if (!ctx.done || !message || !js.includes(message.text)) return visual;
  return { ...visual, message: { ...message, text: `Returned ${formatPython(ctx.returned)}` } };
}

/**
 * Rewrites a Python step as the matching JavaScript step, so the same visualize() can draw it.
 *
 * Python keeps every variable until the function ends. JavaScript drops a block's variables after each pass,
 * and visualize() may count on that. So the variables that JavaScript would not have on this line are left out.
 * This is only for the drawing. Scope and Watch still show what Python really has.
 */
function asJavaScript(ctx: StepContext, py: PythonSource, js?: Pick<Instrumented, 'endLine' | 'scopes'>): StepContext {
  const line = (n: number) => {
    const mapped = py.lines?.[n - 1];
    if (mapped === undefined) throw new Error(`python.lines has no JavaScript line for Python line ${n}.`);
    return mapped;
  };
  const rename = (vars: Record<string, Value>) =>
    Object.fromEntries(Object.entries(vars).map(([k, v]) => [py.vars?.[k] ?? k, v]));
  const jsLine = ctx.done ? (js?.endLine ?? 1) : line(ctx.line);
  let vars = rename(ctx.vars);
  const scope = ctx.done || ctx.kind === 'call' ? undefined : js?.scopes.get(jsLine);
  if (scope) {
    const names = ctx.kind === 'loop' && !ctx.cond ? (scope.after ?? scope.names) : scope.names;
    vars = Object.fromEntries(Object.entries(vars).filter(([k]) => names.includes(k)));
  }
  return {
    ...ctx,
    line: jsLine,
    vars,
    next: ctx.next && rename(ctx.next),
    input: rename(ctx.input),
    loop: ctx.loop && { ...ctx.loop, line: line(ctx.loop.line) },
  };
}

const done = new WeakMap<SolutionSource, Solution>();

/** Runs a Python solution on each of its test cases. Each solution runs once, then the result is reused. */
export function runPythonSolution(python: PythonRuntime, src: SolutionSource): Solution {
  let solution = done.get(src);
  if (!solution) {
    const { visualize: _v, note: _n, python: _p, cases, ...rest } = src;
    solution = {
      ...rest,
      cases: cases.map((c) => {
        const t = python.trace(src.code, src.functionName, c.args);
        if (t.setupError) {
          const input = describeInput([], c.args, formatPython);
          return { name: c.name, input, expected: c.expected, error: t.setupError, steps: [errorStep(t.setupError)] };
        }
        return buildCase(src, { functionName: src.functionName, params: t.params, sites: t.sites }, t, c, formatPython);
      }),
    };
    done.set(src, solution);
  }
  return solution;
}

/** What the debugger shows while Python is starting, or when it could not start: one step with a message. */
export function pythonPlaceholder(src: SolutionSource, message: string): Solution {
  const { visualize: _v, note: _n, python: _p, cases, ...rest } = src;
  return {
    ...rest,
    cases: cases.map((c) => ({
      name: c.name,
      input: '…',
      expected: c.expected,
      steps: [{ line: 1, kind: 'call', vars: {}, note: message, visual: { arrays: [], message: { text: message, tone: 'info' } } }],
    })),
  };
}
