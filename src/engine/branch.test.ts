import { describe, expect, it } from 'vitest';
import { evaluateReversePolishNotation as problem } from '../problems/evaluate-reverse-polish-notation';
import { branchAt } from './branch';
import { tokenizeJs } from './js-tokens';
import { tokenizePython } from './python/py-tokens';

describe('branchAt', () => {
  const js = (code: string, line: number) => branchAt(tokenizeJs(code), line, 'javascript');
  const py = (code: string, line: number) => branchAt(tokenizePython(code), line, 'python');

  it('finds the branch of an if, up to its closing bracket', () => {
    const code = problem.solutions[0].code;
    expect(js(code, 5)).toEqual({ from: 5, to: 20 });
    expect(js(code, 1)).toEqual({ from: 1, to: 24 });
    // An else starts the next branch.
    expect(js(code, 9)).toEqual({ from: 9, to: 10 });
    expect(js(code, 11)).toEqual({ from: 11, to: 12 });
    expect(js(code, 15)).toEqual({ from: 15, to: 17 });
    // A plain line and a closing bracket start nothing.
    expect(js(code, 6)).toBeNull();
    expect(js(code, 20)).toBeNull();
  });

  it('follows a condition on several lines, and skips brackets in strings', () => {
    expect(js("if (\n  a &&\n  b\n) {\n  c('}');\n}\nd();", 1)).toEqual({ from: 1, to: 6 });
    expect(js('nums.sort((a, b) => {\n  return a - b;\n});', 1)).toEqual({ from: 1, to: 3 });
  });

  it('uses the indentation in Python', () => {
    const code = 'def f(a):\n    if a:\n        b = 1\n\n        c = 2\n    else:\n        d = 3\n\n    return a';
    expect(py(code, 1)).toEqual({ from: 1, to: 9 });
    expect(py(code, 2)).toEqual({ from: 2, to: 5 });
    expect(py(code, 6)).toEqual({ from: 6, to: 7 });
    expect(py(code, 3)).toBeNull();
    expect(py('x = [\n    1,\n]\ny = 2', 1)).toEqual({ from: 1, to: 3 });
  });
});
