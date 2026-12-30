import type { Problem, Solution, SolutionSource, Step, StepContext, TestCase, Value, Visual } from '../types/trace';
import { TOO_SLOW, instrument, objectId, trace, type Instrumented, type RawStep, type TraceResult } from './tracer';
import { resolvePython } from './python/solution';
import { copyClassName, formatValue, isGraphNode, isListNode, isTreeNode, sameValue } from './format';

/**
 * Turns a problem file into the Problem the debugger shows.
 * Each solution runs on each test case (see tracer.ts). Then every recorded step
 * gets a note (written here from the real values, or by the solution's note())
 * and a visual (from the solution's visualize()).
 * Python solutions use the same steps, notes and visuals (python/solution.ts). They run later, once Python is loaded.
 */

/** What the notes need to know about the code that ran. */
export type CodeInfo = Pick<Instrumented, 'functionName' | 'params' | 'sites'>;
type Format = (v: Value) => string;

type ProblemSource = Omit<Problem, 'solutions'> & { solutions: SolutionSource[] };

export function defineProblem(p: ProblemSource): Problem {
  return { ...p, solutions: p.solutions.map(runSolution) };
}

export function runSolution(src: SolutionSource): Solution {
  const { visualize: _visualize, note: _note, python, cases, ...rest } = src;
  let inst: Instrumented | undefined;
  let setupError: string | undefined;
  try {
    inst = instrument(src.code, src.functionName);
  } catch (e) {
    setupError = (e as Error).message;
  }
  const solution: Solution = {
    ...rest,
    ...(python && { python: resolvePython(src, python, inst) }),
    cases: cases.map((c): TestCase => {
      const input = describeInput(inst?.params ?? [], c.args);
      if (!inst) return { name: c.name, input, expected: c.expected, error: setupError, steps: [errorStep(setupError!)] };
      return buildCase(src, inst, trace(inst, c.args), c);
    }),
  };
  if (inst) ran.set(solution, { src, inst });
  return solution;
}

/** How each solution was run, so it can run again on your own inputs. */
const ran = new WeakMap<Solution, { src: SolutionSource; inst: Instrumented }>();

/** The parameter names of a solution's function. */
export const paramsOf = (solution: Solution): string[] => ran.get(solution)?.inst.params ?? [];

/**
 * Runs a solution on an input of your own. Nobody wrote down the right answer, so `expected` is what the code returned.
 * With `maxMs`, a run that takes longer stops with an error.
 */
export function runCase(solution: Solution, name: string, args: Value[], maxMs = Infinity): TestCase {
  const { src, inst } = ran.get(solution)!;
  const deadline = performance.now() + maxMs;
  const result = trace(inst, args, deadline);
  const timed: SolutionSource = {
    ...src,
    visualize: (ctx) => {
      if (performance.now() > deadline) {
        result.error ??= TOO_SLOW;
        return NO_VISUAL;
      }
      return src.visualize(ctx);
    },
  };
  const tc = buildCase(maxMs === Infinity ? src : timed, inst, result, { name, args, expected: undefined });
  if (result.error) tc.error ??= result.error;
  return { ...tc, expected: result.returned };
}

/** Turns one recorded run into the test case the debugger shows. */
export function buildCase(
  src: SolutionSource,
  inst: CodeInfo,
  result: TraceResult,
  c: SolutionSource['cases'][number],
  format: Format = formatValue,
): TestCase {
  const raw = result.steps;
  // In-place problems: the answer is a parameter's final value, not the return value.
  if (src.output && !result.error && raw.length) result.returned = raw[raw.length - 1].vars[src.output];
  const input: Record<string, Value> = {};
  inst.params.forEach((name, i) => (input[name] = c.args[i]));
  const errors: string[] = result.error ? [result.error] : [];

  const steps = raw.map((r, i): Step => {
    const last = i === raw.length - 1;
    const ctx: StepContext = {
      vars: r.vars,
      before: r.vars,
      next: raw[i + 1]?.vars,
      line: r.line,
      kind: r.kind,
      cond: r.cond,
      iteration: r.iteration,
      loop: r.loop,
      method: r.method,
      input,
      returned: last ? result.returned : undefined,
      done: last,
    };
    const step: Step = {
      line: r.line,
      kind: r.kind,
      vars: r.vars,
      note: '',
      visual: { arrays: [] },
    };
    const ran = varsAfter(inst, raw, i);
    const changed = Object.entries(ran ?? {}).filter(([k, v]) => !(k in r.vars) || !sameValue(r.vars[k], v));
    const after = changed.length ? Object.fromEntries(changed) : undefined;
    if (after) step.after = after;
    if (r.iteration !== undefined) step.iteration = r.iteration;
    if (r.cond !== undefined) step.cond = r.cond;
    if (last) step.returned = result.returned;
    if (r.method) step.callStack = [r.method.name === inst.functionName ? `new ${r.method.name}` : `${inst.functionName}.${r.method.name}`];

    let custom: string | undefined;
    try {
      custom = src.note?.(ctx);
      step.visual = src.visualize(ran ? { ...ctx, vars: ran } : ctx);
      if (after) {
        markPushed(step.visual, r.vars, after);
        const old = src.visualize(ctx).message;
        if (!step.visual.message?.now && !old?.now) step.visual.message = old;
      }
    } catch (e) {
      const msg = `visualize() or note() failed at step ${i + 1}: ${(e as Error).message}`;
      if (!errors.includes(msg)) errors.push(msg);
      step.visual = { arrays: [], message: { text: 'Visual error', tone: 'danger' } };
    }
    step.note = custom ?? autoNote(src, inst, raw, i, result.returned, last ? result.error : undefined, format);
    return step;
  });

  markNoPointers(steps);

  const tc: TestCase = { name: c.name, input: describeInput(inst.params, c.args, format), args: c.args, expected: c.expected, steps };
  if (errors.length) tc.error = errors.join(' ');
  return tc;
}

/**
 * All variables as they are after a line ran. Undefined for a check, a call or an end: they change nothing.
 * The next loop check sets its own variables (i++). Those belong to that check, so here they keep their value.
 * A variable of a block that just ended keeps its value too.
 */
export function varsAfter(inst: Pick<CodeInfo, 'sites'>, raw: RawStep[], i: number): Record<string, Value> | undefined {
  const next = raw[i + 1];
  if (raw[i].kind !== 'line' || !next || next.kind === 'call') return undefined;
  const header = next.kind === 'loop' && next.site !== undefined ? inst.sites[next.site].names : [];
  const after: Record<string, Value> = Object.fromEntries(Object.entries(next.vars).filter(([name]) => !header.includes(name)));
  // Each step has its own copy of the nodes. So a kept variable must point into the copy of the next step.
  const kept = Object.entries(raw[i].vars).filter(([name]) => !(name in after));
  if (kept.some(([, v]) => v !== null && typeof v === 'object')) {
    const copies = nodesById(Object.values(next.vars));
    const move = (v: Value): Value => {
      const id = v !== null && typeof v === 'object' ? objectId(v) : undefined;
      if (id !== undefined && copies.has(id)) return copies.get(id)!;
      return Array.isArray(v) && v.some((x) => x !== null && typeof x === 'object') ? copyOf(v, v.map(move)) : v;
    };
    for (const [name, v] of kept) after[name] = move(v);
  } else Object.assign(after, Object.fromEntries(kept));
  return after;
}

const copyOf = (v: Value[], copy: Value[]): Value[] => {
  copyClassName(v, copy);
  return copy;
};

/** Every list, tree or graph node that the values reach, by its id. */
function nodesById(values: Value[]): Map<number, Value> {
  const found = new Map<number, Value>();
  const seen = new Set<object>();
  const todo: Value[] = [...values];
  while (todo.length) {
    const v = todo.pop();
    if (v === null || typeof v !== 'object' || seen.has(v)) continue;
    seen.add(v);
    const id = objectId(v);
    if (id !== undefined) found.set(id, v);
    if (Array.isArray(v) || v instanceof Set) todo.push(...v);
    else if (v instanceof Map) for (const [k, x] of v) todo.push(k, x);
    else todo.push(...Object.values(v));
  }
  return found;
}

/** A line that pushes to an array: its new last items are green. */
function markPushed(visual: Visual, before: Record<string, Value>, after: Record<string, Value>) {
  for (const a of visual.arrays) {
    const old = before[a.id];
    const now = after[a.id];
    if (!Array.isArray(old) || !Array.isArray(now) || now.length <= old.length || a.values.length !== now.length) continue;
    if (!old.every((v, i) => sameValue(v, now[i]))) continue;
    const isNew = (i: number) => i >= old.length;
    const cells = now.flatMap((_, i) => (isNew(i) ? [{ index: i, state: 'match' as const }] : []));
    a.cells = [...(a.cells ?? []).filter((c) => !isNew(c.index)), ...cells];
  }
}

/** Finds the arrays that never have a pointer in this run. See ArrayVisual.noPointers. */
function markNoPointers(steps: Step[]) {
  const arrays = steps.flatMap((s) => s.visual.arrays);
  const pointed = new Set(arrays.filter((a) => a.pointers?.length).map((a) => a.id));
  for (const a of arrays) if (!pointed.has(a.id)) a.noPointers = true;
}

/** "nums = [1, 2, 3]" or "s = \"ab\", t = \"ba\"". */
export function describeInput(params: string[], args: Value[], format: Format = formatValue): string {
  return args.map((a, i) => `${params[i] ?? `arg${i + 1}`} = ${format(a)}`).join(', ');
}

export function errorStep(message: string): Step {
  return { line: 1, kind: 'end', vars: {}, note: message, visual: { arrays: [], message: { text: 'Error', tone: 'danger' } } };
}

// ─────────────────────────────── Automatic notes ───────────────────────────────

/** Short form of a value for a note. Long values are cut. */
function shorten(v: Value, format: Format): string {
  const s = format(v);
  return s.length > 48 ? s.slice(0, 45) + '…' : s;
}

const isFields = (v: Value): v is Record<string, Value> =>
  v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Set) && !(v instanceof Map);

/**
 * What changed from one step's variables to the next, e.g. "i: 1 → 2", "seen: added 3",
 * "count[17]: 0 → 1". Variables that left scope are not mentioned.
 */
export function describeChanges(
  before: Record<string, Value>,
  after: Record<string, Value>,
  include: (name: string) => boolean = () => true,
  format: Format = formatValue,
): string[] {
  const short = (v: Value) => shorten(v, format);
  const out: string[] = [];
  const deep: string[] = [];
  for (const [name, b] of Object.entries(after)) {
    if (!include(name)) continue;
    if (!(name in before)) {
      out.push(`${name} = ${short(b)}`);
      continue;
    }
    const a = before[name];
    if (sameValue(a, b)) continue;
    // In a method: say which field of the object changed.
    if ((name === 'this' || name === 'self') && isFields(a) && isFields(b)) {
      out.push(...describeChanges(a, b, undefined, format).map((change) => `${name}.${change}`));
      continue;
    }
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
      const idx = a.map((_, i) => i).filter((i) => !sameValue(a[i], b[i]));
      if (idx.length <= 3) {
        for (const i of idx) out.push(`${name}[${i}]: ${short(a[i])} → ${short(b[i])}`);
        continue;
      }
    }
    if (a instanceof Set && b instanceof Set) {
      const added = [...b].filter((x) => ![...a].some((y) => sameValue(x, y)));
      const removed = [...a].filter((x) => ![...b].some((y) => sameValue(x, y)));
      if (added.length) out.push(`${name}: added ${added.map(short).join(', ')}`);
      if (removed.length) out.push(`${name}: removed ${removed.map(short).join(', ')}`);
      continue;
    }
    if (a instanceof Map && b instanceof Map) {
      // Object keys (graph nodes in Clone Graph) are new copies at every step, so match them by node id.
      const keyOf = (k: Value) => (k !== null && typeof k === 'object' && objectId(k) !== undefined ? `#${objectId(k)}` : k);
      const before = new Map([...a].map(([k, v]) => [keyOf(k), v]));
      const after = new Set([...b.keys()].map(keyOf));
      // A node key is named by its value: "node 1".
      const label = (k: Value) => (isGraphNode(k) || isListNode(k) || isTreeNode(k) ? `node ${short((k as Record<string, Value>).val)}` : short(k));
      for (const [k, v] of b) {
        const kk = keyOf(k);
        if (!before.has(kk)) out.push(`${name}: ${label(k)} → ${short(v)}`);
        else if (!sameValue(before.get(kk), v)) {
          const node = isGraphNode(v) || isListNode(v);
          out.push(node ? `${name}: ${label(k)} → ${short(v)}` : `${name}: ${label(k)} ${short(before.get(kk))} → ${short(v)}`);
        }
      }
      for (const k of a.keys()) if (!after.has(keyOf(k))) out.push(`${name}: deleted ${label(k)}`);
      continue;
    }
    if (isListNode(a) && isListNode(b) && objectId(a) !== undefined && objectId(a) === objectId(b)) {
      // Still the same node, but some link in the list changed. Report only the node whose own link
      // or value changed: after curr.next = prev, say curr.next, not every list that shares the node.
      const na = a as Record<string, Value>;
      const nb = b as Record<string, Value>;
      if (objectId(na.next) !== objectId(nb.next)) out.push(`${name}.next = ${short(nb.next)}`);
      if (!sameValue(na.val, nb.val)) out.push(`${name}.val: ${short(na.val)} → ${short(nb.val)}`);
      continue;
    }
    if (isTreeNode(a) && isTreeNode(b) && objectId(a) !== undefined && objectId(a) === objectId(b)) {
      // The same tree node: name the link that changed (node.left = …), not the whole subtree.
      const na = a as Record<string, Value>;
      const nb = b as Record<string, Value>;
      let any = false;
      for (const side of ['left', 'right']) {
        if (objectId(na[side]) !== objectId(nb[side]) || (na[side] === null) !== (nb[side] === null)) {
          out.push(`${name}.${side} = ${short(nb[side])}`);
          any = true;
        }
      }
      if (!sameValue(na.val, nb.val)) {
        out.push(`${name}.val: ${short(na.val)} → ${short(nb.val)}`);
        any = true;
      }
      // Something deeper changed: show the new subtree, unless another variable names the exact link.
      if (!any) deep.push(`${name} = ${short(b)}`);
      continue;
    }
    // Lists and trees already print in a short form, so show only the new value.
    if (isTreeNode(a) || isTreeNode(b)) {
      out.push(`${name} = ${short(b)}`);
      continue;
    }
    // Lists already print with arrows (1 → 2 → null), so show only the new value.
    if (isListNode(a) || isListNode(b)) out.push(`${name} = ${short(b)}`);
    else out.push(`${name}: ${short(a)} → ${short(b)}`);
  }
  // A tree link changed deep inside: say it once, through the variable that holds that node.
  if (deep.length && !out.some((x) => /\.(left|right) = |\.val: /.test(x))) out.push(...deep);
  return out;
}

export function autoNote(
  src: Pick<SolutionSource, 'code' | 'output'>,
  inst: CodeInfo,
  raw: RawStep[],
  i: number,
  returned: Value,
  error: string | undefined,
  format: Format,
): string {
  const short = (v: Value) => shorten(v, format);
  const bool = (b: boolean | undefined) => format(b);
  const s = raw[i];
  const next = raw[i + 1];
  const prev = raw[i - 1];
  const site = s.site !== undefined ? inst.sites[s.site] : undefined;
  const lineText = src.code.split('\n')[s.line - 1]?.trim() ?? '';
  // A loop check sets its header variables (i++, the next value of a for...of). Those changes
  // belong to the loop step, not to the line that ran just before it.
  const header = new Set(site && site.kind !== 'if' ? site.names : []);
  const nextSite = next?.kind === 'loop' && next.site !== undefined ? inst.sites[next.site] : undefined;
  const nextHeader = new Set(nextSite?.names ?? []);

  switch (s.kind) {
    case 'call':
      if (s.method) {
        const given = Object.entries(s.vars).filter(([name]) => name !== 'this' && name !== 'self');
        const args = given.map(([name, v]) => `${name} = ${format(v)}`).join(', ');
        return s.method.name === inst.functionName ? `Create the object: ${inst.functionName}(${args}).` : `Call ${s.method.name}(${args}).`;
      }
      if (next?.method) return `The test makes ${raw.reduce((n, r) => Math.max(n, (r.method?.index ?? 0) + 1), 0)} calls, one by one.`;
      return `Call ${inst.functionName}(${describeInput(inst.params, inst.params.map((p) => s.vars[p]), format)}).`;
    case 'end':
      if (error) return `The run stopped with an error. ${error}`;
      if (s.method) {
        const value = s.method.returned;
        if (s.method.name === inst.functionName) return 'The object is ready.';
        return value === null || value === undefined ? `${s.method.name} is done. It returns nothing.` : `${s.method.name} returns ${short(value)}.`;
      }
      if (prev?.method) return `All calls are done. They returned ${short(returned)}.`;
      if (src.output) return `${inst.functionName} is done. ${src.output} is now ${short(returned)}.`;
      return `${inst.functionName} returns ${short(returned)}.`;
    case 'test':
      return `Check ${site?.text}: ${bool(s.cond)}.`;
    case 'loop': {
      if (site?.kind === 'forOf') {
        if (!s.cond) return 'No values left, so the loop ends.';
        const changes = prev ? describeChanges(prev.vars, s.vars, (n) => header.has(n), format) : [];
        return `Take the next value: ${changes.join(', ') || site.text}.`;
      }
      const changes = prev ? describeChanges(prev.vars, s.vars, (n) => header.has(n), format) : [];
      const first = s.cond && s.loop?.index === 0;
      const verdict = s.cond ? (first ? 'so enter the loop' : 'so keep looping') : 'so the loop ends';
      return `${changes.length ? changes.join(', ') + '. ' : ''}Check ${site?.text}: ${bool(s.cond)}, ${verdict}.`;
    }
    case 'line': {
      if (/^return\b/.test(lineText)) return next?.kind === 'end' ? `Return ${short(next.method ? next.method.returned : returned)}.` : `Run ${lineText}`;
      if (/^break\b/.test(lineText)) return 'Break out of the loop.';
      if (/^continue\b/.test(lineText)) return 'Skip to the next pass of the loop.';
      const changes = next ? describeChanges(s.vars, next.vars, (n) => !nextHeader.has(n), format) : [];
      return `Run ${lineText.replace(/;$/, '')}. ${changes.length ? 'After it: ' + changes.join(', ') + '.' : 'No variable changes.'}`;
    }
  }
}

/** Ids that keep equal values apart: [3, 1, 3] → ["3", "1", "3#2"]. Use them as ArrayVisual.ids so sorted cells slide. */
export function occurrenceIds(values: Value[]): string[] {
  const seen = new Map<string, number>();
  return values.map((v) => {
    const key = formatValue(v);
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return n === 1 ? key : `${key}#${n}`;
  });
}

/** An empty visual, for steps that draw nothing. */
export const NO_VISUAL: Visual = { arrays: [] };
