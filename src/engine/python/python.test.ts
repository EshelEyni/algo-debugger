import { beforeAll, describe, expect, it } from 'vitest';
import { problems } from '../../problems';
import { list } from '../../problems/linked';
import { encodeAndDecodeStrings } from '../../problems/encode-and-decode-strings';
import { twoSum } from '../../problems/two-sum';
import { tree } from '../../problems/trees';
import type { Solution, SolutionSource, Value } from '../../types/trace';
import { objectId } from '../tracer';
import { validatePythonSolution } from '../validate';
import { formatPython, pythonChildren } from './format';
import { startPythonInNode } from './node';
import { tokenizePython } from './py-tokens';
import type { PythonRuntime } from './runtime';
import { resolvePython, runPythonSolution } from './solution';

let py: PythonRuntime;
beforeAll(async () => {
  py = await startPythonInNode();
}, 60_000);

const run = (code: string, args: Value[] = [], fn = 'f') => py.trace(code, fn, args);

describe('Python tracer', () => {
  it('records loops, tests and variables like the JavaScript tracer', () => {
    const t = run('def f(nums):\n    total = 0\n    for n in nums:\n        if n > 1:\n            total += n\n    return total', [[1, 2]]);
    expect(t.returned).toBe(2);
    expect(t.params).toEqual(['nums']);
    expect(t.steps.map((s) => [s.line, s.kind, s.cond, s.iteration])).toEqual([
      [1, 'call', undefined, undefined],
      [2, 'line', undefined, undefined],
      [3, 'loop', true, 1],
      [4, 'test', false, 1],
      [3, 'loop', true, 2],
      [4, 'test', true, 2],
      [5, 'line', undefined, 2],
      [3, 'loop', false, undefined],
      [6, 'line', undefined, undefined],
      [6, 'end', undefined, undefined],
    ]);
    expect(t.steps[2].vars).toEqual({ nums: [1, 2], total: 0, n: 1 });
  });

  it('keeps elif, while, break, for-else, try and nested functions working', () => {
    const code = `def f(n):
    """A docstring is not a step."""
    out = []
    def add(x):
        nonlocal out
        out.append(x)
    while n > 0:
        if n == 3:
            add('three')
        elif n == 2:
            add('two')
        else:
            break
        n -= 1
    for i in range(2):
        pass
    else:
        add('else')
    try:
        1 // 0
    except ZeroDivisionError:
        add('caught')
    return out`;
    const t = run(code, [3]);
    expect(t.error).toBeUndefined();
    expect(t.returned).toEqual(['three', 'two', 'else', 'caught']);
    expect(t.steps.some((s) => s.line === 2)).toBe(false);
  });

  it('snapshots do not change later, and one object keeps its id', () => {
    const t = run('def f(a):\n    a.append(1)\n    a.append(2)\n    return a', [[]]);
    expect(t.steps.map((s) => (s.vars.a as Value[]).length)).toEqual([0, 0, 1, 2, 2]);
    expect(new Set(t.steps.map((s) => objectId(s.vars.a))).size).toBe(1);
  });

  it('reports errors, syntax errors, a missing function and endless loops', () => {
    expect(run('def f(a):\n    return a[5]', [[1]]).error).toBe('IndexError: list index out of range');
    expect(run('def f(:\n    pass').setupError).toMatch(/syntax error on line 1/);
    expect(run('def g():\n    pass').setupError).toMatch(/no top-level "def f/);
    expect(run('def f():\n    while True:\n        try:\n            x = 1\n        except Exception:\n            pass').error).toMatch(/endless loop/);
  });

  it('passes linked lists, cycles and trees both ways', () => {
    const reverse = 'def f(head):\n    prev = None\n    while head:\n        head.next, prev, head = prev, head, head.next\n    return prev';
    expect(formatPython(run(reverse, [list([1, 2, 3]) as Value]).returned!)).toBe('3 → 2 → 1 → None');
    expect(formatPython(run('def f(head):\n    return head', [list([1, 2, 3], 1) as Value]).returned!)).toBe('1 → 2 → 3 → ↺ 1');
    const swap = 'def f(root):\n    return TreeNode(root.val, root.right, root.left)';
    expect(formatPython(run(swap, [tree([1, 2, 3]) as Value]).returned!)).toBe('Tree [1, 3, 2]');
  });

  it('prints Python types the Python way', () => {
    const show = (expr: string) =>
      formatPython(run(`from collections import Counter, deque\ndef f():\n    return ${expr}`).returned!);
    for (const text of ['(1,)', '(1, 2)', '[True, None]', "{'a': 1}", '{3}', 'set()', '{}', 'deque([1])', "Counter({'a': 2})", 'inf', '"it\'s"']) {
      expect(show(text === 'inf' ? 'float("inf")' : text)).toBe(text);
    }
    expect(show('2 ** 70')).toBe(String(2n ** 70n));
    expect(show('len')).toBe('<builtin_function_or_method len>');
    expect(pythonChildren(new Map([['a', 1]]))).toEqual([{ name: "'a'", value: 1 }, { name: 'len()', value: 1, meta: true }]);
  });
});

describe('Python expressions', () => {
  it('evaluates real Python on a copy of the step', () => {
    const { steps } = run('from collections import defaultdict\ndef f(nums):\n    d = defaultdict(list)\n    return d', [[3, 4, 5]]);
    const { vars } = steps.at(-1)!;
    expect(py.evalExpr('nums[-1] // 2', vars)).toEqual({ ok: true, value: 2 });
    expect(py.evalExpr('[n for n in nums if n in nums]', vars)).toEqual({ ok: true, value: [3, 4, 5] });
    expect(py.evalExpr('nums.pop()', vars)).toEqual({ ok: true, value: 5 });
    expect(py.evalExpr('d["new"]', vars)).toEqual({ ok: true, value: [] });
    expect(py.evalExpr('(len(nums), len(d))', vars)).toEqual({ ok: true, value: [3, 0] });
    expect(py.evalExpr('nope', vars)).toMatchObject({ ok: false, kind: 'not-in-scope' });
    expect(py.evalExpr('nums[9]', vars)).toMatchObject({ ok: false, kind: 'error' });
    expect(py.syntaxError('nums[')).not.toBeNull();
    expect(py.syntaxError('nums[0]')).toBeNull();
  });
});

describe('Python tokenizer', () => {
  it('colors and hovers Python', () => {
    const [line] = tokenizePython('if len(nums) > 0 and x.get(k, 0): # note');
    expect(line.map((t) => t.text).join('')).toBe('if len(nums) > 0 and x.get(k, 0): # note');
    expect(line.find((t) => t.text === 'len')?.hover).toBe('len(nums)');
    expect(line.find((t) => t.text === 'get')?.hover).toBe('x.get(k, 0)');
    expect(line.at(-1)).toMatchObject({ type: 'comment' });
    const lines = tokenizePython('"""a\nb""" + c');
    expect(lines.map((l) => l[0].type)).toEqual(['string', 'string']);
  });
});

describe('Python solutions', () => {
  const all = problems.flatMap((p) => p.solutions.flatMap((s) => (s.python ? [[`${p.id}: ${s.name}`, s.python] as const] : [])));

  it.each(all)('%s passes every case with no issues', (_name, src) => {
    expect(validatePythonSolution(runPythonSolution(py, src))).toEqual([]);
  });

  it('covers every Arrays & Hashing solution', () => {
    const missing = problems
      .filter((p) => p.category === 'Arrays & Hashing')
      .flatMap((p) => p.solutions.filter((s) => !s.python).map((s) => `${p.id}: ${s.name}`));
    expect(missing).toEqual([]);
  });

  it('draws every run, and ends on the returned value', () => {
    for (const p of problems) {
      for (const s of p.solutions) {
        if (!s.python) continue;
        const kinds = (cases: Solution['cases']) => cases.map((c) => [c.steps[0].visual.arrays.length > 0, c.steps.at(-1)!.visual.message?.text.toLowerCase()]);
        const shown = kinds(runPythonSolution(py, s.python).cases);
        expect(shown.length, p.id).toBe(s.cases.length);
        for (const [drawn, message] of shown) {
          expect(drawn, p.id).toBe(true);
          expect(message, p.id).toMatch(/^returned/);
        }
      }
    }
  });

  it('hides variables from the drawing that JavaScript would have dropped', () => {
    const decode = runPythonSolution(py, encodeAndDecodeStrings.solutions[1].python!);
    // The second time the inner loop looks for '#', Python still has the old length. The drawing must not use it.
    const search = decode.cases[0].steps.filter((s) => s.line === 6 && s.vars.i === 7);
    expect(search[0].vars.length).toBe(5);
    expect(search[0].visual.arrays[0].cells).toContainEqual({ index: 7, state: 'compare' });
  });

  it('draws the Python run with the JavaScript visualize()', () => {
    const hash = runPythonSolution(py, twoSum.solutions[1].python!);
    const { steps } = hash.cases[0];
    const found = steps.find((s) => s.kind === 'test' && s.cond)!;
    expect(found.visual.message?.text).toBe('Found 3 at index 0');
    expect(found.note).toBe('Check diff in index_of: True.');
    expect(found.visual.arrays.map((a) => a.id)).toEqual(['nums', 'indexOf']);
  });

  it('explains a missing line in python.lines', () => {
    const js: SolutionSource = {
      name: 'Short map',
      functionName: 'f',
      code: 'function f(a) {\n    return a;\n}',
      watch: [],
      iterationColumns: [],
      cases: [{ name: 'one', args: [1], expected: 1 }],
      visualize: () => ({ arrays: [] }),
    };
    const src = resolvePython(js, { functionName: 'f', code: 'def f(a):\n    return a', lines: [1], watch: [], iterationColumns: [] }, undefined);
    expect(runPythonSolution(py, src).cases[0].error).toMatch(/no JavaScript line for Python line 2/);
  });
});
