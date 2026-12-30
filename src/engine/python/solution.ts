import type { PythonSource, Scene, Solution, SolutionSource, StepContext, TestCase, Value, Visual } from '../../types/trace';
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
  const resolved: SolutionSource = {
    ...shared,
    approach: py.approach ?? src.approach,
    complexity: py.complexity ?? src.complexity,
    code: py.code,
    functionName: py.functionName,
    watch: py.watch,
    iterationColumns: py.iterationColumns,
    output: py.output ?? src.output,
    note: py.note,
    visualize: py.visualize ?? ((ctx) => inPython(src.visualize(asJavaScript(ctx, py, js)), ctx, py)),
  };
  versions.set(resolved, py);
  return resolved;
}

/** What each resolved Python solution was made from. scripts/compare-python.ts reads it. */
export const versions = new WeakMap<SolutionSource, PythonSource>();

/** Words the JavaScript drawing the Python way: "Returned true" says "Returned True", and minStack says min_stack. */
function inPython(visual: Visual, ctx: StepContext, py: PythonSource): Visual {
  const out = withPythonNames(visual, py.vars);
  const message = visual.message;
  if (!ctx.done || !message || !isReturned(message.text, ctx.returned)) return out;
  return { ...out, message: { ...message, text: `Returned ${formatPython(ctx.returned)}` } };
}

function isReturned(text: string, returned: Value | undefined): boolean {
  if (text === `Returned ${returned}`) return true;
  try {
    return text === `Returned ${JSON.stringify(returned)}`;
  } catch {
    return false; // JSON can't write a cycle, e.g. a cloned graph
  }
}

const CONSTANTS: Record<string, string> = { true: 'True', false: 'False', null: 'None', undefined: 'None' };

/**
 * Shows the Python variable names in a drawing made by the JavaScript visualize().
 * Pointers and labels that start with a name are renamed. Inside other text, only names like minStack are,
 * because a name like next may also be a normal word. The small labels under cells say True instead of true.
 */
export function withPythonNames(visual: Visual, vars: PythonSource['vars'] = {}): Visual {
  const names = new Map<string, string>();
  for (const [python, js] of Object.entries(vars)) if (!names.has(js)) names.set(js, python);
  const inText = (text: string) => text.replace(/\b[a-z]+[A-Z]\w*\b/g, (word) => names.get(word) ?? word);
  const inLabel = (label: string) => inText(label.replace(/^[A-Za-z_]\w*(?=$| \(|\[)/, (word) => names.get(word) ?? word));
  const rename = <T extends { label: string; pointers?: { name: string }[] }>(part: T): T => ({
    ...part,
    label: inLabel(part.label),
    ...(part.pointers && { pointers: part.pointers.map((p) => ({ ...p, name: inLabel(p.name) })) }),
  });
  return {
    ...visual,
    arrays: visual.arrays.map((a) => ({
      ...rename(a),
      ...(a.indexLabels && { indexLabels: a.indexLabels.map((text) => text.replace(/\b(true|false|null|undefined)\b/g, (w) => CONSTANTS[w])) }),
    })),
    ...(visual.graphs && { graphs: visual.graphs.map(rename) }),
    ...(visual.grids && { grids: visual.grids.map(rename) }),
    ...(visual.scene && { scene: renameScene(visual.scene, inLabel) }),
    ...(visual.message && { message: { ...visual.message, text: inText(visual.message.text) } }),
  };
}

/**
 * Rewrites a Python step as the matching JavaScript step, so the same visualize() can draw it.
 *
 * Python keeps every variable until the function ends. JavaScript drops a block's variables after each pass,
 * and visualize() may count on that. So the variables that JavaScript would not have on this line are left out.
 * This is only for the drawing. Scope and Watch still show what Python really has.
 */
function asJavaScript(ctx: StepContext, py: PythonSource, js?: Pick<Instrumented, 'endLine' | 'scopes'>): StepContext {
  const codeLines = py.code.split('\n').length;
  if (py.lines && py.lines.length !== codeLines) {
    throw new Error(`python.lines has ${py.lines.length} entries, but the Python code has ${codeLines} lines.`);
  }
  const line = (n: number) => {
    const mapped = py.lines?.[n - 1];
    if (!mapped) throw new Error(`python.lines has no JavaScript line for Python line ${n}.`);
    return mapped;
  };
  const rename = (vars: Record<string, Value>) =>
    Object.fromEntries(Object.entries(vars).map(([k, v]) => [py.vars?.[k] ?? k, v]));
  const jsLine = ctx.done ? (js?.endLine ?? 1) : line(ctx.line);
  const convert = (vars: Record<string, Value>, before = vars) => (py.convert ? py.convert(rename(vars), rename(before)) : rename(vars));
  let vars = convert(ctx.vars, ctx.before);
  let before = convert(ctx.before);
  const scope = ctx.kind === 'call' ? undefined : js?.scopes.get(jsLine);
  if (scope) {
    const only = (all: Record<string, Value>, names: string[]) => Object.fromEntries(Object.entries(all).filter(([k]) => names.includes(k)));
    const after = scope.after ?? scope.names;
    vars = only(vars, ctx.kind === 'line' || (ctx.kind === 'loop' && !ctx.cond) ? after : scope.names);
    before = only(before, scope.names);
  }
  return {
    ...ctx,
    line: jsLine,
    vars,
    before,
    next: ctx.next && convert(ctx.next),
    input: rename(ctx.input),
    loop: ctx.loop && { ...ctx.loop, line: line(ctx.loop.line) },
  };
}

/** The names in an extra animation: pointers, wall heights and arrays. */
function renameScene(scene: Scene, inLabel: (label: string) => string): Scene {
  const rename = <T extends { name: string }>(list: T[] | undefined) => list?.map((x) => ({ ...x, name: inLabel(x.name) }));
  const pointers = rename(scene.pointers);
  return scene.kind === 'rain' ? { ...scene, pointers, levels: rename(scene.levels), rows: rename(scene.rows) } : { ...scene, pointers };
}

const done = new WeakMap<SolutionSource, Solution>();

/** Runs a Python solution on each of its test cases. Each solution runs once, then the result is reused. */
export function runPythonSolution(python: PythonRuntime, src: SolutionSource): Solution {
  let solution = done.get(src);
  if (!solution) {
    const { visualize: _v, note: _n, python: _p, cases, ...rest } = src;
    solution = {
      ...rest,
      cases: cases.map((c) => runPythonCase(python, src, c)),
    };
    done.set(src, solution);
  }
  return solution;
}

/** Runs a Python solution on one input. */
export function runPythonCase(python: PythonRuntime, src: SolutionSource, c: SolutionSource['cases'][number]): TestCase {
  const t = python.trace(src.code, src.functionName, c.args);
  if (t.setupError) {
    const input = describeInput([], c.args, formatPython);
    return { name: c.name, input, expected: c.expected, error: t.setupError, steps: [errorStep(t.setupError)] };
  }
  return buildCase(src, { functionName: src.functionName, params: t.params, sites: t.sites }, t, c, formatPython);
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
