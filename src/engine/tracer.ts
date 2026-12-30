import { parse } from 'acorn';
import type { MethodCall, StepKind, Value } from '../types/trace';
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
 *
 * A solution can also be a class (Min Stack). Then every method is stepped, and trace() makes the calls of the
 * test case one by one. A method that another method calls runs as part of the line that calls it, like a helper.
 *
 * Step Into needs the lines inside helpers too. instrument(code, name, true) also adds calls to every
 * named helper: functions, methods, and arrow functions in a variable. Each call to one is recorded
 * apart, on the step that made it (RawStep.calls), so the main steps stay the same (see calls.ts).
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
  /** The helper calls this line made, in order. Recorded only for Step Into. */
  calls?: RawCall[];
  /** For a class: the running call of the test case. */
  method?: MethodCall;
}

/** One run of a helper function. */
export interface RawCall {
  /** Index into Instrumented.helpers. */
  helper: number;
  /** From the call to the return, like the steps of the main function. */
  steps: RawStep[];
  returned: Value;
}

/** A helper function that Step Into can enter. */
export interface Helper {
  name: string;
  params: string[];
  startLine: number;
  endLine: number;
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
  /** The code as it was written. */
  source: string;
  /** The names it declares at the top level: the functions, classes and constants. */
  topNames: string[];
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
  /** Empty unless the code was instrumented for Step Into. */
  helpers: Helper[];
  /** True when the solution is a class. */
  isClass: boolean;
}

/** The arguments of a class solution: the names of the calls, and the arguments of each one. */
export const CLASS_PARAMS = ['ops', 'args'];

export interface TraceResult {
  steps: RawStep[];
  returned?: Value;
  /** Set when the code threw an error, or ran too many steps. */
  error?: string;
}

/** Stops endless loops. Real solutions on small inputs stay far below this. */
export const MAX_STEPS = 5000;

/** The error of a run that passed its deadline (see trace). */
export const TOO_SLOW = 'Stopped after too much time.';

/** Steps recorded inside helpers, for one run. After this many, new calls are not recorded. */
export const MAX_HELPER_STEPS = 20000;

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

/**
 * Adds the recording calls to `functionName` in `code`. Throws a readable error if the code can't be parsed.
 * With `withHelpers`, it also adds them to the named helper functions.
 */
export function instrument(code: string, functionName: string, withHelpers = false): Instrumented {
  let program: N;
  try {
    program = parse(code, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  } catch (e) {
    throw new Error(`The code has a syntax error: ${(e as Error).message}`);
  }
  const fn: N = program.body.find((n: N) => n.type === 'FunctionDeclaration' && n.id?.name === functionName);
  const cls: N = program.body.find((n: N) => n.type === 'ClassDeclaration' && n.id?.name === functionName);
  if (!fn && !cls) throw new Error(`The code has no top-level "function ${functionName}(...)".`);

  const edits: Edit[] = [];
  let seq = 0;
  const open = (pos: number, text: string) => edits.push({ pos, text, close: false, seq: seq++ });
  const close = (pos: number, text: string) => edits.push({ pos, text, close: true, seq: seq++ });
  const sites: Site[] = [];
  const scopes: Instrumented['scopes'] = new Map();
  const src = (node: N) => code.slice(node.start, node.end);
  /** Code in a loop header that runs before the loop's step is recorded. Its helper calls belong to that step. */
  const ahead = (node: N) => {
    if (!withHelpers || !node) return;
    open(node.start, '(__rt.ahead(), (');
    close(node.end, '))');
  };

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
        ahead(s.right);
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
        if (s.type === 'ForStatement') {
          if (s.init?.type === 'VariableDeclaration') s.init.declarations.forEach((d: N) => ahead(d.init));
          else ahead(s.init);
          ahead(s.update);
        }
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

    scopes.set(line, { names: scope, after: scope.concat(declaredNames(s)) });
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

  const helpers: Helper[] = [];

  /** The functions that are stepped: the main function, or the methods of the class. */
  const mains: N[] = fn
    ? [fn]
    : cls.body.body.filter((m: N) => m.type === 'MethodDefinition' && !m.value.generator && !m.value.async).map((m: N) => m.value);
  for (const f of mains) {
    const own: string[] = [...(fn ? [] : ['this']), ...f.params.flatMap(patternNames)];
    const top = own.concat(f.body.body.flatMap(declaredNames));
    // At the end, read whatever function-level variables exist. Getters for ones that were never
    // declared (an early return) throw, and the recorder skips them.
    const fin = `__rt.fin(${getters(top)});`;
    scopes.set(f.loc.end.line, { names: top });
    if (fn) {
      open(f.body.start + 1, fin);
    } else {
      // Step Into also needs each method as a helper, for when another method calls it.
      const id = withHelpers ? helpers.length : -1;
      if (withHelpers) {
        const m: N = cls.body.body.find((x: N) => x.value === f);
        helpers.push({ name: `${functionName}.${m.key.name ?? src(m.key)}`, params: own.slice(1), startLine: f.loc.start.line, endLine: f.loc.end.line });
      }
      open(f.body.start + 1, `__rt.enterMethod(${id}, ${f.loc.start.line}, ${f.loc.end.line}, ${getters(own)}); try { ${fin}`);
      close(f.body.end - 1, '} finally { __rt.leaveMethod(); }');
    }
    // In a class, one call is one iteration. So the loops of a method start at depth 1.
    list(f.body.body, own, fn ? 0 : 1);
  }

  /** Records a helper: its call, its lines, and what it returns. `outer` is what it can see around it. */
  function helper(f: N, name: string, outer: string[], hasThis: boolean) {
    const own: string[] = f.params.flatMap(patternNames);
    const id = helpers.length;
    helpers.push({ name, params: own, startLine: f.loc.start.line, endLine: f.loc.end.line });
    const seen = (names: string[]) => {
      const g = getters([...names, ...outer]);
      return hasThis ? g.replace(/^\{/, '{this: () => this, ') : g;
    };
    if (f.body.type !== 'BlockStatement') {
      open(f.body.start, `__rt.expression(${id}, ${f.body.loc.start.line}, ${seen(own)}, () => (`);
      close(f.body.end, '))');
      return;
    }
    // The body's own block keeps its let and const apart from the finally, so the end reads them with getters.
    const all = own.concat(f.body.body.flatMap(declaredNames));
    open(f.body.start + 1, `__rt.open(${id}, ${seen(own)}); try { __rt.fin(${seen(all)});`);
    list(f.body.body, [...own, ...outer], 0);
    close(f.body.end - 1, '} finally { __rt.shut(); }');
  }

  /**
   * Finds the named helpers. `outer` holds the names around the node, and `inHelper` says
   * if a return belongs to a recorded helper. `name` is the name a function gets from its parent.
   */
  function find(node: N, outer: string[], inHelper: boolean, name?: string) {
    if (!node || typeof node.type !== 'string') return;
    let around = outer;
    let recorded = inHelper;
    if (/Function/.test(node.type)) {
      const isMain = mains.includes(node);
      const label: string | undefined = node.id?.name ?? name;
      // The body of a generator or an async function does not run in one go, so it is not recorded.
      recorded = !isMain && label !== undefined && !node.generator && !node.async;
      if (recorded) helper(node, label!, outer, name?.includes('.') ?? false);
      else if (isMain && !fn) recorded = true; // the methods of the class are already in helpers
      around = [...node.params.flatMap(patternNames), ...outer];
    } else if (node.type === 'BlockStatement') {
      around = [...node.body.flatMap(declaredNames), ...outer];
    } else if (LOOPS.has(node.type)) {
      around = [...declaredNames(node.init ?? node.left ?? {}), ...outer];
    } else if (node.type === 'ReturnStatement' && node.argument && inHelper) {
      open(node.argument.start, '__rt.ret((');
      close(node.argument.end, '))');
    }
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier') {
      find(node.init, around, recorded, node.id.name);
      return;
    }
    if (node.type === 'ClassDeclaration') {
      for (const m of node.body.body) {
        const key = m.type === 'MethodDefinition' && !m.computed ? (m.key.name ?? String(m.key.value)) : undefined;
        find(m.value, around, false, key && `${node.id.name}.${key}`);
      }
      return;
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach((c) => find(c, around, recorded));
      else if (child && typeof child === 'object') find(child, around, recorded);
    }
  }
  if (withHelpers) for (const n of program.body) find(n, [], false);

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
    source: code,
    topNames: program.body.flatMap(declaredNames),
    startLine: (fn ?? cls).loc.start.line,
    endLine: (fn ?? cls).loc.end.line,
    params: fn ? fn.params.flatMap(patternNames) : CLASS_PARAMS,
    sites,
    scopes,
    helpers,
    isClass: !fn,
  };
}

// ─────────────────────────────── Recording ───────────────────────────────

type Getters = Record<string, () => unknown>;

export class StepLimit extends Error {}

/** One running function: the main one, or a helper. Each keeps its own steps and loops. */
interface Frame {
  steps: RawStep[];
  passes: number;
  /** True while the outermost loop is in an iteration. Steps then get its iteration number. */
  inTop: boolean;
  loops: { id: number; line: number; index: number }[];
  final: Getters;
  /** True while a loop header runs before its step is recorded. */
  ahead: boolean;
  /** Helper calls that wait for that step. */
  waiting: RawCall[];
  /** Set for a helper. */
  call?: RawCall;
  /** False for calls past MAX_HELPER_STEPS. */
  recorded: boolean;
}

const newFrame = (call?: RawCall, recorded = true): Frame => ({
  steps: call?.steps ?? [],
  passes: 0,
  inTop: false,
  loops: [],
  final: {},
  ahead: false,
  waiting: [],
  call,
  recorded,
});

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
  private main = newFrame();
  /** The running functions, innermost last. */
  private frames = [this.main];
  private f = this.main;
  private helperSteps = 0;
  /** For a class: the running call, how many methods are open, and the last line of the outer one. */
  private method?: MethodCall;
  private openMethods = 0;
  private methodEnd?: number;

  constructor(
    private helpers: Helper[],
    private deadline = Infinity,
  ) {}

  get steps() {
    return this.main.steps;
  }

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
    const top = this.f.loops[this.f.loops.length - 1];
    return top ? { line: top.line, index: top.index } : undefined;
  }

  private push(step: RawStep) {
    const f = this.f;
    if (!f.recorded) return;
    if (f.call) this.helperSteps++;
    else if (f.steps.length >= MAX_STEPS) throw new StepLimit(`Stopped after ${MAX_STEPS} steps. Is there an endless loop?`);
    if (performance.now() > this.deadline) throw new StepLimit(TOO_SLOW);
    const loop = this.loopInfo();
    const s: RawStep = { ...step };
    if (loop) s.loop = loop;
    if (this.method && !f.call) s.method = this.method;
    if (f.waiting.length) s.calls = f.waiting.splice(0);
    f.ahead = false;
    f.steps.push(s);
  }

  private currentIteration() {
    return this.f.inTop ? this.f.passes : undefined;
  }

  /** A loop pass starts: count it, and track the pass index of this loop. */
  private enter(id: number, line: number, depth: number) {
    if (depth === 0) {
      this.f.passes++;
      this.f.inTop = true;
    }
    const top = this.f.loops[this.f.loops.length - 1];
    if (top?.id === id) top.index++;
    else this.f.loops.push({ id, line, index: 0 });
  }

  private leave(id: number, depth: number) {
    if (this.f.loops[this.f.loops.length - 1]?.id === id) this.f.loops.pop();
    if (depth === 0) this.f.inTop = false;
  }

  call(line: number, vars: Record<string, Value>) {
    this.push({ line, kind: 'call', vars });
  }

  step(line: number, g: Getters) {
    // A call past the limit is not recorded, so don't copy its variables either.
    if (this.f.recorded) this.push({ line, kind: 'line', vars: this.read(g), iteration: this.currentIteration() });
  }

  test(site: number, value: unknown) {
    const last = this.f.steps[this.f.steps.length - 1];
    if (last) {
      last.kind = 'test';
      last.cond = Boolean(value);
      last.site = site;
    }
    return value;
  }

  loop(site: number, line: number, depth: number, g: Getters, check: () => unknown) {
    const vars = this.f.recorded ? this.read(g) : {};
    this.f.ahead = true;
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
    this.f.final = g;
  }

  end(line: number, returned: Value) {
    this.main.steps.push({ line, kind: 'end', vars: this.read(this.main.final) });
    return returned;
  }

  // ── Methods of a class ──

  /** The test case makes its next call. */
  begin(name: string, index: number, results: Value[]) {
    this.method = { name, index, results };
    this.methodEnd = undefined;
    this.main.passes = index + 1;
    this.main.inTop = true;
  }

  enterMethod(helper: number, startLine: number, endLine: number, g: Getters) {
    if (this.openMethods++ > 0) {
      // Another method made this call, so it runs as part of that line.
      if (helper >= 0) return this.open(helper, g);
      this.f = newFrame(undefined, false);
      this.frames.push(this.f);
      return;
    }
    this.methodEnd = endLine;
    this.push({ line: startLine, kind: 'call', vars: this.read(g), iteration: this.currentIteration() });
  }

  leaveMethod() {
    if (--this.openMethods > 0) this.shut();
  }

  /** The call returned. A class without a constructor has no step for it. */
  finish(returned: Value, results: Value[]) {
    if (this.methodEnd !== undefined) {
      this.main.loops = [];
      this.method = { ...this.method!, results, returned };
      this.push({ line: this.methodEnd, kind: 'end', vars: this.read(this.main.final), iteration: this.currentIteration() });
    }
    this.method = undefined;
  }

  // ── Helpers (Step Into) ──

  ahead() {
    this.f.ahead = true;
  }

  /** A helper was called. Its steps go on the step of the line that called it. */
  open(helper: number, g: Getters) {
    const from = this.f;
    const call: RawCall = { helper, steps: [], returned: undefined };
    const recorded = from.recorded && this.helperSteps < MAX_HELPER_STEPS;
    if (recorded) {
      const last = from.steps[from.steps.length - 1];
      if (from.ahead || !last) from.waiting.push(call);
      else (last.calls ??= []).push(call);
    }
    this.f = newFrame(call, recorded);
    this.f.final = g;
    this.frames.push(this.f);
    if (recorded) this.push({ line: this.helpers[helper].startLine, kind: 'call', vars: this.read(g) });
  }

  ret(value: unknown) {
    if (this.f.recorded && this.f.call) this.f.call.returned = snapshot(value);
    return value;
  }

  /** The helper returned (or threw): go back to the function that called it. */
  shut() {
    const { call, recorded, final } = this.f;
    if (call && recorded) this.push({ line: this.helpers[call.helper].endLine, kind: 'end', vars: this.read(final) });
    this.frames.pop();
    this.f = this.frames[this.frames.length - 1];
  }

  /** An arrow function without braces: its expression is its only line. */
  expression(helper: number, line: number, g: Getters, value: () => unknown) {
    this.open(helper, g);
    try {
      this.step(line, g);
      return this.ret(value());
    } finally {
      this.shut();
    }
  }
}

// ─────────────────────────────── The solution's functions, for Watch ───────────────────────────────

/** How many lines of the solution's functions one Watch expression may run. */
export const MAX_EVAL_LINES = 20000;

/** The code that each step's variables came from. */
const programs = new WeakMap<object, Instrumented>();

function remember(steps: RawStep[], inst: Instrumented) {
  for (const s of steps) {
    programs.set(s.vars, inst);
    s.calls?.forEach((c) => remember(c.steps, inst));
  }
}

/** Takes the recorder's place in a Watch expression. It records nothing, and stops a call that never ends. */
function silentRecorder() {
  let left = MAX_EVAL_LINES;
  const count = () => {
    if (--left < 0) throw new StepLimit(`Stopped after ${MAX_EVAL_LINES} lines. Is there an endless loop?`);
  };
  const same = (value: unknown) => value;
  const nothing = () => {};
  return {
    step: count,
    head: count,
    open: count,
    enterMethod: count,
    leaveMethod: nothing,
    test: (_site: number, value: unknown) => value,
    loop: (_site: number, _line: number, _depth: number, _g: Getters, check: () => unknown) => {
      count();
      return check();
    },
    iter: (_site: number, _line: number, _depth: number, _g: Getters, items: Iterable<unknown>) => items,
    expression: (_helper: number, _line: number, _g: Getters, value: () => unknown) => {
      count();
      return value();
    },
    ret: same,
    fin: nothing,
    exit: nothing,
    shut: nothing,
    ahead: nothing,
  };
}

type MakeFunctions = (rt: ReturnType<typeof silentRecorder>) => Getters;
const functionMakers = new Map<string, MakeFunctions>();

/**
 * The functions and classes of the solution that these variables came from, so a Watch expression can call them.
 * They are made fresh each time, so one expression can't affect the next.
 */
export function solutionFunctions(vars: object): Getters {
  const inst = programs.get(vars);
  if (!inst) return {};
  let make = functionMakers.get(inst.source);
  if (!make) {
    // Recorded helpers count their lines, and that is what stops an endless call.
    const { code } = instrument(inst.source, inst.functionName, true);
    make = new Function('__rt', `${code}\nreturn ${getters(inst.topNames)};`) as MakeFunctions;
    functionMakers.set(inst.source, make);
  }
  return make(silentRecorder());
}

/** Makes the calls of a test case on a class: `ops` are the names, `args` the arguments. Returns what each call returned. */
function makeCalls(Class: new (...a: unknown[]) => object, rec: Recorder, [ops, args]: Value[], results: Value[]) {
  const name = Class.name;
  if (!Array.isArray(ops) || !Array.isArray(args) || ops.length !== args.length) {
    throw new Error('ops and args must be two lists of the same length.');
  }
  let object: Record<string, unknown> | undefined;
  ops.forEach((op, i) => {
    const input = Array.isArray(args[i]) ? args[i] : [args[i]];
    const isNew = op === name;
    if (!isNew && !object) throw new Error(`The first call must be "${name}". It creates the object.`);
    if (!isNew && (op === 'constructor' || typeof object![op as string] !== 'function')) throw new Error(`${name} has no method "${String(op)}".`);
    rec.begin(op as string, i, [...results]);
    let value: Value = null;
    if (isNew) object = new Class(...input) as Record<string, unknown>;
    else value = snapshot((object![op as string] as (...a: unknown[]) => unknown)(...input)) ?? null;
    results.push(value);
    rec.finish(value, [...results]);
  });
  rec.fin({ this: () => object });
}

/** Runs the instrumented function on `args` and records every step. Never throws. It stops at `deadline`, a performance.now() time. */
export function trace(inst: Instrumented, args: Value[], deadline?: number): TraceResult {
  const rec = new Recorder(inst.helpers, deadline);
  // Each run gets its own copy of the inputs, because solutions may change them (e.g. sort in place).
  const input = args.map((a) => snapshot(a));
  const callVars: Record<string, Value> = {};
  if (!inst.isClass) inst.params.forEach((name, i) => (callVars[name] = snapshot(input[i])));

  let returned: Value = undefined;
  let error: string | undefined;
  try {
    const make = new Function('__rt', `${inst.code}\nreturn ${inst.functionName};`) as (rt: Recorder) => (...a: Value[]) => unknown;
    const fn = make(rec);
    rec.call(inst.startLine, callVars);
    if (inst.isClass) {
      const results: Value[] = [];
      makeCalls(fn as unknown as new (...a: unknown[]) => object, rec, input, results);
      returned = results;
    } else {
      returned = snapshot(fn(...input));
    }
  } catch (e) {
    error = e instanceof StepLimit ? e.message : `${(e as Error)?.name ?? 'Error'}: ${(e as Error)?.message ?? String(e)}`;
  }
  rec.end(inst.endLine, returned);
  remember(rec.steps, inst);
  return { steps: rec.steps, returned, error };
}
