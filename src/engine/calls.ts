import type { FunctionCall, Step, Value } from '../types/trace';
import { clamp } from './player';
import { autoNote } from './runner';
import { formatValue } from './format';
import { formatPython } from './python/format';
import type { PythonRuntime } from './python/runtime';
import { instrument, trace, type Instrumented, type RawCall } from './tracer';

/**
 * Step Into and Step Out.
 *
 * The normal run records only the main function. withCalls() runs the code once more and records the
 * helper functions too. It puts each helper call on the step that made it. A call has its own
 * steps, and those can have calls as well.
 *
 * A Place says where the debugger is: one Spot for each open function, the main one first.
 */

/** What callOf() needs to know about the code that ran. */
interface Ran extends Pick<Instrumented, 'sites' | 'helpers'> {
  code: string;
  format: (v: Value) => string;
}

const done = new WeakMap<Step[], Step[]>();

/**
 * The steps of one run, with `calls` on the steps that called a helper. The main steps stay the same.
 * Pass `python` when the code is Python. Each run is done once, then the result is reused.
 */
export function withCalls(code: string, functionName: string, steps: Step[], args: Value[] | undefined, python?: PythonRuntime): Step[] {
  if (!args) return steps;
  let out = done.get(steps);
  if (!out) {
    out = record(code, functionName, steps, args, python);
    done.set(steps, out);
  }
  return out;
}

function record(code: string, functionName: string, steps: Step[], args: Value[], python?: PythonRuntime): Step[] {
  try {
    const inst = python ? python.trace(code, functionName, args, true) : instrument(code, functionName, true);
    if (inst.helpers.length === 0) return steps;
    const raw = 'steps' in inst ? inst.steps : trace(inst, args).steps;
    const ran: Ran = { code, sites: inst.sites, helpers: inst.helpers, format: python ? formatPython : formatValue };
    // The second run must match the first one, line by line. If not (random numbers), leave Step Into out.
    if (raw.length !== steps.length || raw.some((r, i) => r.line !== steps[i].line)) return steps;
    return steps.map((s, i) => (raw[i].calls ? { ...s, calls: raw[i].calls.map((c) => callOf(c, ran, [functionName])) } : s));
  } catch {
    return steps;
  }
}

function callOf(raw: RawCall, ran: Ran, stack: string[]): FunctionCall {
  const { name, params } = ran.helpers[raw.helper];
  const callStack = [name, ...stack];
  const info = { functionName: name, params, sites: ran.sites };
  return {
    name,
    returned: raw.returned,
    steps: raw.steps.map((r, i): Step => ({
      line: r.line,
      kind: r.kind,
      vars: r.vars,
      ...(r.cond !== undefined && { cond: r.cond }),
      ...(r.kind === 'end' && { returned: raw.returned }),
      note: autoNote({ code: ran.code }, info, raw.steps, i, raw.returned, undefined, ran.format),
      visual: { arrays: [] },
      callStack,
      ...(r.calls && { calls: r.calls.map((c) => callOf(c, ran, callStack)) }),
    })),
  };
}

/** A step in one function, and how many of its calls are already behind you. */
export interface Spot {
  step: number;
  done: number;
}

export type Place = Spot[];

export const placeAt = (step: number): Place => [{ step, done: 0 }];

/** The steps of the innermost open function. */
export function stepsAt(main: Step[], place: Place): Step[] {
  let steps = main;
  for (const { step, done } of place.slice(0, -1)) steps = steps[step].calls![done].steps;
  return steps;
}

/** The call you just came back from, if any. */
export function justLeft(main: Step[], place: Place): FunctionCall | undefined {
  const { step, done } = place[place.length - 1];
  return done > 0 ? stepsAt(main, place)[step]?.calls?.[done - 1] : undefined;
}

export function canStepInto(main: Step[], place: Place): boolean {
  const { step, done } = place[place.length - 1];
  return (stepsAt(main, place)[step]?.calls?.length ?? 0) > done;
}

/** Runs the rest of the open helper, and goes back to the line that called it. */
export function stepOut(place: Place): Place {
  if (place.length === 1) return place;
  const from = place[place.length - 2];
  return [...place.slice(0, -2), { step: from.step, done: from.done + 1 }];
}

/** Next line of the same function. After its last line, goes back to the caller. */
export function stepOver(main: Step[], place: Place): Place {
  const last = stepsAt(main, place).length - 1;
  const { step } = place[place.length - 1];
  if (step < last) return [...place.slice(0, -1), { step: step + 1, done: 0 }];
  return stepOut(place);
}

/** Enters the next helper call of this line. A line with no call left just runs. */
export function stepInto(main: Step[], place: Place): Place {
  return canStepInto(main, place) ? [...place, { step: 0, done: 0 }] : stepOver(main, place);
}

/** One line back. From the first line of a helper, goes back to the line that called it. */
export function stepBack(place: Place): Place {
  const { step } = place[place.length - 1];
  if (step === 0 && place.length > 1) return place.slice(0, -1);
  return [...place.slice(0, -1), { step: clamp(step - 1, 0, step), done: 0 }];
}

/** True when `place` is a new line, not a line you came back to. */
const arrived = (place: Place) => place[place.length - 1].done === 0;

/** The next place on a breakpoint, also inside helpers. Falls back to the end of the run. */
export function nextBreakpoint(main: Step[], from: Place, breakpoints: ReadonlySet<number>): Place {
  for (let p = from; ; ) {
    const next = stepInto(main, p);
    if (next === p) return p;
    p = next;
    if (arrived(p) && breakpoints.has(stepsAt(main, p)[p[p.length - 1].step].line)) return p;
  }
}

/** Where Play goes next: like stepOver, but it stops at a breakpoint inside a helper on the way. */
export function playNext(main: Step[], from: Place, breakpoints: ReadonlySet<number>): { place: Place; hit: boolean } {
  for (let p = from; ; ) {
    const next = stepInto(main, p);
    if (next === p) return { place: p, hit: false };
    p = next;
    if (arrived(p) && breakpoints.has(stepsAt(main, p)[p[p.length - 1].step].line)) return { place: p, hit: true };
    if (p.length < from.length || (p.length === from.length && arrived(p))) return { place: p, hit: false };
  }
}
