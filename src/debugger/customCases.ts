import { useCallback, useMemo, useState } from 'react';
import type { Problem, Solution, TestCase, Value } from '../types/trace';
import { canType, inputText, parseInput } from '../engine/inputs';
import { paramsOf, runCase } from '../engine/runner';
import { sameValue } from '../engine/format';
import { getUserData, setUserData } from './userData';

/**
 * Your own examples. Each problem keeps a list of them in user data (localStorage), as the text you typed.
 * They run like the built-in test cases and come after them.
 */

interface Saved {
  name: string;
  /** The text of each argument, in order. */
  texts: string[];
}

export interface CustomCase extends Saved {
  args: Value[];
}

/** The built-in values of each parameter. They show which type it takes. */
const examplesOf = (s: Solution): Value[][] => paramsOf(s).map((_, i) => s.cases.map((c) => c.args?.[i]));

/** Encode and Decode Strings is the only problem where the two solutions take different inputs. */
const sameInputs = (p: Problem) => p.solutions.every((s) => s.cases.every((c, i) => c.input === p.solutions[0].cases[i]?.input));

const keyOf = (p: Problem, solutionIndex: number) => `cases:${p.id}${sameInputs(p) ? '' : `/${solutionIndex}`}`;

/** False for the few problems whose input can't be typed, like a graph. */
export function canAddCase(s: Solution): boolean {
  const examples = examplesOf(s);
  return examples.length > 0 && examples.every(canType);
}

export interface InputField {
  name: string;
  text: string;
}

/** The fields of the input box, filled with the input of a test case. */
export function fieldsOf(s: Solution, testCase: TestCase): InputField[] {
  return examplesOf(s).map((examples, i) => ({ name: paramsOf(s)[i], text: inputText(testCase.args![i], examples) }));
}

const parseAll = (s: Solution, texts: string[]) => examplesOf(s).map((examples, i) => parseInput(texts[i] ?? '', paramsOf(s)[i], examples));

/** Saved examples that can still be read. A broken one is left out. */
export function loadCustomCases(p: Problem, solutionIndex: number): CustomCase[] {
  const saved = getUserData(keyOf(p, solutionIndex));
  if (!Array.isArray(saved)) return [];
  return (saved as Partial<Saved>[]).flatMap((c) => {
    if (typeof c?.name !== 'string' || !Array.isArray(c.texts) || !c.texts.every((t) => typeof t === 'string')) return [];
    try {
      return [{ name: c.name, texts: c.texts, args: parseAll(p.solutions[solutionIndex], c.texts) }];
    } catch {
      return [];
    }
  });
}

const runs = new WeakMap<Solution, Map<string, TestCase>>();

/** Runs a solution on one of your examples. Each one runs once, then the result is reused. */
function run(s: Solution, c: CustomCase): TestCase {
  let done = runs.get(s);
  if (!done) runs.set(s, (done = new Map()));
  const key = JSON.stringify([c.name, c.texts]);
  let tc = done.get(key);
  if (!tc) done.set(key, (tc = runCase(s, c.name, c.args)));
  return tc;
}

/** The problem with your examples after the built-in ones. */
export function withCustomCases(p: Problem, solutionIndex: number, custom: CustomCase[]): Problem {
  if (custom.length === 0) return p;
  const shared = sameInputs(p);
  return {
    ...p,
    solutions: p.solutions.map((s, i) => (shared || i === solutionIndex ? { ...s, cases: [...s.cases, ...custom.map((c) => run(s, c))] } : s)),
  };
}

/** A run that takes longer than this is refused. The page can't do anything else while the code runs. */
const MAX_MS = 1500;

/** What is wrong with the text you typed. An `error` stops it. A `warning` can be ignored. */
export interface InputProblem {
  error?: string;
  warning?: string;
}

/** Reads the inputs and tries them on every solution, before they are saved. */
export function checkInput(p: Problem, solutionIndex: number, texts: string[]): InputProblem {
  let args: Value[];
  try {
    args = parseAll(p.solutions[solutionIndex], texts);
  } catch (e) {
    return { error: (e as Error).message };
  }
  const solutions = sameInputs(p) ? p.solutions : [p.solutions[solutionIndex]];
  const results = solutions.map((s) => runCase(s, '', args, MAX_MS));
  const failed = results.find((r) => r.error)?.error;
  if (failed?.startsWith('Stopped after')) return { error: 'This input is too big to step through. Try a smaller one.' };
  if (failed) return { error: `The code can't run on this input. Check that it follows the rules of the problem. (${failed})` };
  if (results.some((r) => !sameValue(r.expected, results[0].expected))) {
    return { warning: 'The solutions give different answers for this input. It may break a rule of the problem, for example that the list must be sorted.' };
  }
  return {};
}

/** Your examples for the open problem. `save` returns the place of the example in the list. */
export function useCustomCases(p: Problem, solutionIndex: number) {
  const [version, setVersion] = useState(0);
  // `version` changes on every save, so the list is read again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const custom = useMemo(() => loadCustomCases(p, solutionIndex), [p, solutionIndex, version]);

  const store = useCallback(
    (list: Saved[]) => {
      setUserData(keyOf(p, solutionIndex), list.length ? list.map(({ name, texts }) => ({ name, texts })) : undefined);
      setVersion((v) => v + 1);
    },
    [p, solutionIndex],
  );

  /** Saves a new example, or replaces the one at `at`. */
  const save = (texts: string[], at?: number): number => {
    if (at !== undefined) {
      store(custom.map((c, i) => (i === at ? { ...c, texts } : c)));
      return at;
    }
    const numbers = custom.map((c) => Number(/\d+$/.exec(c.name)?.[0]) || 0);
    store([...custom, { name: `My example ${Math.max(0, ...numbers) + 1}`, texts }]);
    return custom.length;
  };
  const remove = (at: number) => store(custom.filter((_, i) => i !== at));

  return { custom, save, remove };
}
