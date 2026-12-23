import { parse } from 'acorn';
import type { StepKind, Value } from '../types/trace';
import { copyClassName } from './format';

/**
 * Runs a real JavaScript function and records a snapshot before every line runs.
 *
 * How it works:
 * 1. acorn parses the code.
 * 2. instrument() adds small calls to the main function's code:
 *    - before each statement: __rt.step(line, getters)
 *    - around each if test:   __rt.test(site, <test>)
 *    - around each loop test: __rt.loop(site, line, depth, getters, () => (<test>))
 *    - for...of:              __rt.iter(...) around the list, __rt.head(...) at the start of the body
 *    "getters" is an object like { i: () => i, nums: () => nums }. It reads the variables
 *    in scope at that point. Which variables are in scope is worked out from the code.
 * 3. trace() runs the instrumented code with a Recorder as __rt. The Recorder copies
 *    every variable at each call, so each step keeps the values of that moment.
 *
 * Only the main function is stepped. Helper functions and callbacks (like the compare
 * function of sort) run normally, as part of the line that calls them.
 */

/** One recorded moment, before notes and visuals are added (see runner.ts). */
export interface RawStep {
  line: number;
  kind: StepKind;
  vars: Record<string, Value>;
  iteration?: number;
  cond?: boolean;
  loop?: { line: number; index: number };
  /** Which if or loop this step checks, as an index into Instrumented.sites. */
  site?: number;
}

export interface Site {
  kind: 'if' | 'loop' | 'forOf';
  line: number;
  /** The condition's source text, e.g. "i < nums.length". For for...of: the loop variable(s). */
  text: string;
  /** Variables the loop header sets, e.g. ["i"] for `for (let i = 0; ...; i++)`. Empty for if. */
  names: string[];
}

export interface Instrumented {
  /** The instrumented source. Running it defines the functions. */
  code: string;
  functionName: string;
  /** Line of `function name(...)`. */
  startLine: number;
  /** Line of the function's closing brace. */
  endLine: number;
  params: string[];
  sites: Site[];
  /**
   * The variables in scope on each line. A for...of line has two lists: `names` when it takes a value,
   * and `after` when no values are left. Python uses it to draw with JavaScript's scope (python/solution.ts).
   */
  scopes: Map<number, { names: string[]; after?: string[] }>;
}

export interface TraceResult {
  steps: RawStep[];
  returned?: Value;
  /** Set when the code threw an error, or ran too many steps. */
  error?: string;
}

/** Stops endless loops. Real solutions on small inputs stay far below this. */
export const MAX_STEPS = 5000;

// ─────────────────────────────── Instrumenting ───────────────────────────────

// acorn's node types are loose here on purpose: we only read a few fields of each node.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type N = any;

interface Edit {
  pos: number;
  text: string;
  /** Opening text goes in front of everything else at the same position, closing text after. */
  close: boolean;
  seq: number;
}

/** Names bound by a declaration pattern: `x`, `[a, b]`, `{ a, b: c }`, `...rest`. */
function patternNames(p: N): string[] {
  if (!p) return [];
  switch (p.type) {
    case 'Identifier':
      return [p.name];
    case 'AssignmentPattern':
      return patternNames(p.left);
    case 'RestElement':
      return patternNames(p.argument);
    case 'ArrayPattern':
      return p.elements.flatMap(patternNames);
    case 'ObjectPattern':
      return p.properties.flatMap((q: N) => patternNames(q.type === 'RestElement' ? q : q.value));
    default:
      return [];
  }
}

function declaredNames(stmt: N): string[] {
  if (stmt.type === 'VariableDeclaration') return stmt.declarations.flatMap((d: N) => patternNames(d.id));
  if ((stmt.type === 'FunctionDeclaration' || stmt.type === 'ClassDeclaration') && stmt.id) return [stmt.id.name];
  return [];
}

const getters = (names: string[]) => `{${[...new Set(names)].map((n) => `${n}: () => ${n}`).join(', ')}}`;

const LOOPS = new Set(['ForStatement', 'WhileStatement', 'DoWhileStatement', 'ForOfStatement', 'ForInStatement']);

/** Adds the recording calls to `functionName` in `code`. Throws a readable error if the code can't be parsed. */
export function instrument(code: string, functionName: string): Instrumented {
  let program: N;
  try {
    program = parse(code, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  } catch (e) {
    throw new Error(`The code has a syntax error: ${(e as Error).message}`);
  }
  const fn: N = program.body.find((n: N) => n.type === 'FunctionDeclaration' && n.id?.name === functionName);
  if (!fn) throw new Error(`The code has no top-level "function ${functionName}(...)".`);

  const edits: Edit[] = [];
  let seq = 0;
  const open = (pos: number, text: string) => edits.push({ pos, text, close: false, seq: seq++ });
  const close = (pos: number, text: string) => edits.push({ pos, text, close: true, seq: seq++ });
  const sites: Site[] = [];
  const scopes: Instrumented['scopes'] = new Map();
  const src = (node: N) => code.slice(node.start, node.end);

  /** Statements in a block. Each statement sees the names declared before it. */
  function list(stmts: N[], scope: string[], depth: number) {
    let names = scope;
    for (const s of stmts) {
      visit(s, names, depth, true);
      names = names.concat(declaredNames(s));
    }
  }

  /** The body of an if or loop. A body without braces gets braces, so a call can go in front of it. */
  function body(node: N, scope: string[], depth: number) {
    if (node.type === 'BlockStatement') list(node.body, scope, depth);
    else visit(node, scope, depth, false);
  }

  function visit(s: N, scope: string[], depth: number, inBlock: boolean) {
    if (s.type === 'BlockStatement') return list(s.body, scope, depth);
    if (s.type === 'FunctionDeclaration' || s.type === 'EmptyStatement') return;
    if (!inBlock) {
      open(s.start, '{');
      close(s.end, '}');
    }
    const line: number = s.loc.start.line;

    if (LOOPS.has(s.type)) {
      const id = sites.length;
      if (s.type === 'ForOfStatement' || s.type === 'ForInStatement') {
        const loopScope = scope.concat(s.left.type === 'VariableDeclaration' ? declaredNames(s.left) : []);
        const names = s.left.type === 'VariableDeclaration' ? declaredNames(s.left) : patternNames(s.left);
        scopes.set(line, { names: loopScope, after: scope });
        sites.push({ kind: 'forOf', line, text: src(s.left).replace(/^(const|let|var)\s+/, ''), names });
        open(s.right.start, `__rt.iter(${id}, ${line}, ${depth}, ${getters(scope)}, `);
        close(s.right.end, ')');
        if (s.body.type === 'BlockStatement') {
          open(s.body.start + 1, `__rt.head(${id}, ${line}, ${depth}, ${getters(loopScope)});`);
          list(s.body.body, loopScope, depth + 1);
        } else {
          open(s.body.start, `{__rt.head(${id}, ${line}, ${depth}, ${getters(loopScope)});`);
          visit(s.body, loopScope, depth + 1, true);
          close(s.body.end, '}');
        }
      } else {
        const names: string[] = s.type === 'ForStatement' && s.init ? declaredNames(s.init) : [];
        const loopScope = scope.concat(names);
        scopes.set(s.test ? s.test.loc.start.line : line, { names: loopScope });
        if (s.test) {
          sites.push({ kind: 'loop', line: s.test.loc.start.line, text: src(s.test), names });
          open(s.test.start, `__rt.loop(${id}, ${s.test.loc.start.line}, ${depth}, ${getters(loopScope)}, () => (`);
          close(s.test.end, '))');
        } else {
          sites.push({ kind: 'loop', line, text: 'true', names });
        }
        body(s.body, loopScope, depth + 1);
      }
      // A break leaves the loop without a failed check, so tell the recorder it ended.
      close(s.end, `;__rt.exit(${id}, ${depth});`);
      return;
    }

    scopes.set(line, { names: scope });
    open(s.start, `__rt.step(${line}, ${getters(scope)});`);
    if (s.type === 'IfStatement') {
      const id = sites.length;
      sites.push({ kind: 'if', line: s.test.loc.start.line, text: src(s.test), names: [] });
      open(s.test.start, `__rt.test(${id}, `);
      close(s.test.end, ')');
      body(s.consequent, scope, depth);
      if (s.alternate) body(s.alternate, scope, depth);
    }
  }

  const params: string[] = fn.params.flatMap(patternNames);
  const top: string[] = params.concat(fn.body.body.flatMap(declaredNames));
  // At the end, read whatever function-level variables exist. Getters for ones that were never
  // declared (an early return) throw, and the recorder skips them.
  open(fn.body.start + 1, `__rt.fin(${getters(top)});`);
  scopes.set(fn.loc.end.line, { names: top });
  list(fn.body.body, params, 0);

  edits.sort((a, b) => a.pos - b.pos || Number(b.close) - Number(a.close) || (a.close ? b.seq - a.seq : a.seq - b.seq));
  let out = '';
  let at = 0;
  for (const e of edits) {
    out += code.slice(at, e.pos) + e.text;
    at = e.pos;
  }
  out += code.slice(at);

  return {
    code: out,
    functionName,
    startLine: fn.loc.start.line,
    endLine: fn.loc.end.line,
    params,
    sites,
    scopes,
  };
}

// ─────────────────────────────── Recording ───────────────────────────────

type Getters = Record<string, () => unknown>;

class StepLimit extends Error {}

/*
 * Object ids. Every step stores copies, so the same linked list node is a different object in each step.
 * To keep track of it, each live object gets a number the first time it is copied, and every copy of it
 * gets the same number. objectId(copy) returns it. The animation uses it as the node's id, so a node
 * keeps its place (and slides) when the list is rewired.
 */
const liveIds = new WeakMap<object, number>();
const copyIds = new WeakMap<object, number>();
let nextId = 1;

/** The id of the live object this value is a copy of. Same object in two steps → same id. */
export function objectId(v: unknown): number | undefined {
  return v !== null && typeof v === 'object' ? copyIds.get(v) : undefined;
}

/** Gives a value that came from Python the id of its live object. */
export function setObjectId(v: object, id: number) {
  copyIds.set(v, id);
}

/** Walks a value and its copy side by side, and gives each copy the id of its original. */
function tagCopies(orig: unknown, copy: unknown, seen: Set<object>) {
  if (orig === null || typeof orig !== 'object' || copy === null || typeof copy !== 'object') return;
  if (seen.has(orig)) return;
  seen.add(orig);
  let id = liveIds.get(orig);
  if (id === undefined) {
    id = nextId++;
    liveIds.set(orig, id);
  }
  copyIds.set(copy, id);
  // structuredClone makes plain objects, so remember the class: the copy still prints as "ListNode {…}".
  copyClassName(orig, copy);
  if (orig instanceof Map && copy instanceof Map) {
    const b = [...copy];
    [...orig].forEach(([k, x], i) => {
      tagCopies(k, b[i]?.[0], seen);
      tagCopies(x, b[i]?.[1], seen);
    });
  } else if (orig instanceof Set && copy instanceof Set) {
    const b = [...copy];
    [...orig].forEach((x, i) => tagCopies(x, b[i], seen));
  } else {
    for (const k of Object.keys(orig)) tagCopies((orig as Record<string, unknown>)[k], (copy as Record<string, unknown>)[k], seen);
  }
}

/** A value that structuredClone can copy: functions, symbols and bigints become short labels. */
function cloneable(v: unknown): unknown {
  if (typeof v === 'function') return `ƒ ${v.name || 'anonymous'}`;
  if (typeof v === 'symbol' || typeof v === 'bigint') return String(v);
  return v;
}

/** Deep copy of a value, so later changes don't reach older steps. Functions become a short label. */
export function snapshot(v: unknown): Value {
  const raw = cloneable(v);
  try {
    const copy = structuredClone(raw) as Value;
    tagCopies(raw, copy, new Set());
    return copy;
  } catch {
    return String(v);
  }
}

class Recorder {
  steps: RawStep[] = [];
  private passes = 0;
  /** True while the outermost loop is in an iteration. Steps then get its iteration number. */
  private inTop = false;
  private loops: { id: number; line: number; index: number }[] = [];
  private final: Getters = {};

  private read(g: Getters): Record<string, Value> {
    const raw: Record<string, unknown> = {};
    for (const [name, get] of Object.entries(g)) {
      try {
        raw[name] = cloneable(get());
      } catch {
        // Not declared yet (let/const before its line). It is not in scope.
      }
    }
    // Copy all variables in one go, so two variables that point to the same object (head and curr)
    // still point to the same copy.
    try {
      const copy = structuredClone(raw) as Record<string, Value>;
      tagCopies(raw, copy, new Set());
      return copy;
    } catch {
      const out: Record<string, Value> = {};
      for (const [name, v] of Object.entries(raw)) out[name] = snapshot(v);
      return out;
    }
  }

  private loopInfo() {
    const top = this.loops[this.loops.length - 1];
    return top ? { line: top.line, index: top.index } : undefined;
  }

  private push(step: RawStep) {
    if (this.steps.length >= MAX_STEPS) throw new StepLimit(`Stopped after ${MAX_STEPS} steps. Is there an endless loop?`);
    const loop = this.loopInfo();
    const s: RawStep = { ...step };
    if (loop) s.loop = loop;
    this.steps.push(s);
  }

  private currentIteration() {
    return this.inTop ? this.passes : undefined;
  }

  /** A loop pass starts: count it, and track the pass index of this loop. */
  private enter(id: number, line: number, depth: number) {
    if (depth === 0) {
      this.passes++;
      this.inTop = true;
    }
    const top = this.loops[this.loops.length - 1];
    if (top?.id === id) top.index++;
    else this.loops.push({ id, line, index: 0 });
  }

  private leave(id: number, depth: number) {
    if (this.loops[this.loops.length - 1]?.id === id) this.loops.pop();
    if (depth === 0) this.inTop = false;
  }

  call(line: number, vars: Record<string, Value>) {
    this.push({ line, kind: 'call', vars });
  }

  step(line: number, g: Getters) {
    this.push({ line, kind: 'line', vars: this.read(g), iteration: this.currentIteration() });
  }

  test(site: number, value: unknown) {
    const last = this.steps[this.steps.length - 1];
    if (last) {
      last.kind = 'test';
      last.cond = Boolean(value);
      last.site = site;
    }
    return value;
  }

  loop(site: number, line: number, depth: number, g: Getters, check: () => unknown) {
    const vars = this.read(g);
    const value = check();
    if (value) this.enter(site, line, depth);
    else this.leave(site, depth);
    this.push({ line, kind: 'loop', vars, cond: Boolean(value), site, iteration: this.currentIteration() });
    return value;
  }

  /** for...of: the loop variable just got its next value. */
  head(site: number, line: number, depth: number, g: Getters) {
    this.enter(site, line, depth);
    this.push({ line, kind: 'loop', vars: this.read(g), cond: true, site, iteration: this.currentIteration() });
  }

  /** for...of: walks the list, then records the last check that finds no value left. */
  *iter(site: number, line: number, depth: number, g: Getters, items: Iterable<unknown>) {
    yield* items;
    this.leave(site, depth);
    this.push({ line, kind: 'loop', vars: this.read(g), cond: false, site, iteration: this.currentIteration() });
  }

  exit(site: number, depth: number) {
    this.leave(site, depth);
  }

  fin(g: Getters) {
    this.final = g;
  }

  end(line: number, returned: Value) {
    this.steps.push({ line, kind: 'end', vars: this.read(this.final) });
    return returned;
  }
}

/** Runs the instrumented function on `args` and records every step. Never throws. */
export function trace(inst: Instrumented, args: Value[]): TraceResult {
  const rec = new Recorder();
  // Each run gets its own copy of the inputs, because solutions may change them (e.g. sort in place).
  const input = args.map((a) => snapshot(a));
  const callVars: Record<string, Value> = {};
  inst.params.forEach((name, i) => (callVars[name] = snapshot(input[i])));

  let returned: Value = undefined;
  let error: string | undefined;
  try {
    const make = new Function('__rt', `${inst.code}\nreturn ${inst.functionName};`) as (rt: Recorder) => (...a: Value[]) => unknown;
    const fn = make(rec);
    rec.call(inst.startLine, callVars);
    returned = snapshot(fn(...input));
  } catch (e) {
    error = e instanceof StepLimit ? e.message : `${(e as Error)?.name ?? 'Error'}: ${(e as Error)?.message ?? String(e)}`;
  }
  rec.end(inst.endLine, returned);
  return { steps: rec.steps, returned, error };
}
