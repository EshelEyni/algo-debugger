import { beforeAll, describe, expect, it } from 'vitest';
import { problems } from '../../problems';
import { list } from '../../problems/linked';
import { encodeAndDecodeStrings } from '../../problems/encode-and-decode-strings';
import { twoSum } from '../../problems/two-sum';
import { tree } from '../../problems/trees';
import type { Solution, SolutionSource, Value } from '../../types/trace';
import { justLeft, placeAt, stepInto, stepOut, stepsAt, withCalls } from '../calls';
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

  it('orders a set of strings the same way on every start', () => {
    expect(py.evalExpr('sys.flags.hash_randomization', py.trace('import sys\ndef f():\n    pass', 'f', []).steps[0].vars)).toEqual({ ok: true, value: 0 });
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

describe('Python hover', () => {
  it('stops an expression that never ends', () => {
    const loop = py.trace('def f(x):\n    return x\ndef g():\n    while True:\n        pass', 'f', [1]);
    expect(py.evalExpr('g()', loop.steps[0].vars)).toMatchObject({ ok: false, kind: 'error', message: expect.stringMatching(/endless loop/) });
    expect(py.evalExpr('x + 1', loop.steps[0].vars)).toEqual({ ok: true, value: 2 });
  });

  // The page evaluates each of these on every step, to know which words can show a value.
  // A budget for the test: the first, middle and last steps of the first test case.
  it('evaluates every hover expression of every solution', () => {
    for (const p of problems) {
      for (const s of p.solutions) {
        const { steps } = runPythonSolution(py, s.python!).cases[0];
        const hovers = new Set(tokenizePython(s.python!.code).flat().flatMap((t) => (t.hover ? [t.hover] : [])));
        for (const at of [0, Math.floor(steps.length / 2), steps.length - 1]) {
          for (const e of hovers) expect(py.evalExpr(e, steps[at].vars), `${p.id}: ${e}`).toBeDefined();
        }
      }
    }
  }, 60_000);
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

  it('covers every solution of every problem', () => {
    const missing = problems.flatMap((p) => p.solutions.filter((s) => !s.python).map((s) => `${p.id}: ${s.name}`));
    expect(missing).toEqual([]);
  });

  it('draws every run, and ends on the returned value', () => {
    for (const p of problems) {
      for (const s of p.solutions) {
        if (!s.python) continue;
        // An empty input, like no lists at all, draws nothing in JavaScript either.
        const kinds = (cases: Solution['cases']) => cases.map(({ steps }) => {
          const { arrays, graphs = [], grids = [] } = steps.at(-1)!.visual;
          return [arrays.length + graphs.length + grids.length > 0, steps.at(-1)!.visual.message?.text.toLowerCase()];
        });
        const shown = kinds(runPythonSolution(py, s.python).cases);
        const inJs = kinds(s.cases);
        expect(shown.length, p.id).toBe(s.cases.length);
        for (const [i, [drawn, message]] of shown.entries()) {
          expect(drawn, p.id).toBe(inJs[i][0]);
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

  it('steps through the methods of a class, and makes its calls', () => {
    const code = [
      'class Counter:',
      '    def __init__(self, start):',
      '        self.n = start',
      '    def add(self, by):',
      '        for _ in range(by):',
      '            self.n += 1',
      '        return self.get()',
      '    def get(self):',
      '        return self.n',
    ].join('\n');
    const t = run(code, [['Counter', 'add', 'get'], [[5], [1], []]], 'Counter');
    expect(t.error).toBeUndefined();
    expect(t.returned).toEqual([null, 6, 6]);
    // add() calls get(). That call is part of line 7, so its lines are not steps.
    expect(t.steps.map((s) => [s.line, s.kind, s.method?.index, s.iteration])).toEqual([
      [1, 'call', undefined, undefined],
      [2, 'call', 0, 1], [3, 'line', 0, 1], [3, 'end', 0, 1],
      [4, 'call', 1, 2], [5, 'loop', 1, 2], [6, 'line', 1, 2], [5, 'loop', 1, 2], [7, 'line', 1, 2], [7, 'end', 1, 2],
      [8, 'call', 2, 3], [9, 'line', 2, 3], [9, 'end', 2, 3],
      [9, 'end', undefined, undefined],
    ]);
    expect(t.steps[4].method).toEqual({ name: 'add', index: 1, results: [null] });
    expect(t.steps[9].method).toEqual({ name: 'add', index: 1, results: [null, 6], returned: 6 });
    expect(py.evalExpr('self.n + by', t.steps[4].vars)).toEqual({ ok: true, value: 6 });
    // Step Into goes inside get().
    const into = py.trace(code, 'Counter', [['Counter', 'add', 'get'], [[5], [1], []]], true);
    expect(into.steps.map((s) => s.line)).toEqual(t.steps.map((s) => s.line));
    const call = into.steps[8].calls![0];
    expect(call.returned).toBe(6);
    expect(call.steps.map((s) => [s.line, s.kind])).toEqual([[8, 'call'], [9, 'line'], [9, 'end']]);
    expect(run(code, [['Counter', 'nope'], [[5], []]], 'Counter').error).toContain('Counter has no method "nope"');
    expect(run(code, [['add'], [[5]]], 'Counter').error).toContain('The first call must be "Counter"');
  });

  it('shows the Python names in the drawing', () => {
    const stacks = runPythonSolution(py, problems.find((p) => p.id === 'min-stack')!.solutions[1].python!);
    const labels = stacks.cases[0].steps.at(-1)!.visual.arrays.map((a) => a.label).join(' ');
    expect(labels).toContain('min_stack');
    expect(labels).not.toContain('minStack');
    const paths = runPythonSolution(py, problems.find((p) => p.id === 'binary-tree-maximum-path-sum')!.solutions[1].python!);
    const small = paths.cases[0].steps.flatMap((s) => s.visual.arrays.flatMap((a) => a.indexLabels ?? []));
    expect(small).toContain('True');
    expect(small).not.toContain('true');
  });

  it('draws a returned graph with cycles', () => {
    const clone = runPythonSolution(py, problems.find((p) => p.id === 'clone-graph')!.solutions[1].python!);
    expect(clone.cases[0].error).toBeUndefined();
    expect(clone.cases[0].steps.at(-1)!.visual.graphs).toHaveLength(2);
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
    expect(runPythonSolution(py, src).cases[0].error).toMatch(/has 1 entries, but the Python code has 2 lines/);
    const zero = resolvePython(js, { functionName: 'f', code: 'def f(a):\n    return a', lines: [1, 0], watch: [], iterationColumns: [] }, undefined);
    expect(runPythonSolution(py, zero).cases[0].error).toMatch(/no JavaScript line for Python line 2/);
  });
});

describe('Python Step Into', () => {
  const deep = (code: string, args: Value[] = []) => py.trace(code, 'f', args, true);

  it('records helpers, nested functions, methods and lambdas', () => {
    const t = deep(
      'class Box:\n    def __init__(self, v):\n        self.v = v\n    def get(self):\n        return self.v\n' +
        'def up(x):\n    return x + 1\n' +
        'def f(n):\n    def down(k):\n        if k > 0:\n            return down(k - 1)\n        return n\n' +
        '    twice = lambda x: x * 2\n    i = 0\n    while up(i) < 2:\n        i = up(i)\n    for j in range(up(0)):\n        pass\n    return twice(down(1)) + Box(3).get()',
      [7],
    );
    expect(t.error).toBeUndefined();
    expect(t.returned).toBe(17);
    const calls = t.steps.flatMap((s) => (s.calls ?? []).map((c) => [s.line, t.helpers[c.helper].name, c.returned]));
    expect(calls).toEqual([
      [15, 'up', 1],
      [16, 'up', 1],
      [15, 'up', 2],
      [17, 'up', 1],
      [19, 'down', 7],
      [19, 'twice', 14],
      [19, 'Box.__init__', null],
      [19, 'Box.get', 3],
    ]);
    const down = t.steps.flatMap((s) => s.calls ?? []).find((c) => t.helpers[c.helper].name === 'down')!;
    expect(down.steps.map((s) => [s.line, s.kind])).toEqual([[9, 'call'], [10, 'test'], [11, 'line'], [11, 'end']]);
    expect(down.steps.flatMap((s) => s.calls ?? [])).toHaveLength(1);
    expect(down.steps[1].vars).toMatchObject({ k: 1, n: 7 });
    // Watch works inside a helper, and can call helpers too.
    expect(py.evalExpr('k + n', down.steps[1].vars)).toEqual({ ok: true, value: 8 });
    expect(py.evalExpr('up(k)', down.steps[1].vars)).toEqual({ ok: true, value: 2 });
  });

  it('does not record the calls that copying the variables makes', () => {
    const t = deep('class K:\n    def __init__(self):\n        self.a = 1\n    def __hash__(self):\n        return 1\ndef f():\n    d = {K(): 1}\n    x = 1\n    return x');
    expect(t.steps.map((s) => s.calls?.length ?? 0)).toEqual([0, 2, 0, 0, 0]);
  });

  it('steps in and out with Python notes', () => {
    const code = 'def f(a):\n    if ok(a):\n        return 1\n    return 0\ndef ok(x):\n    return x > 1';
    const plain = py.trace(code, 'f', [2]).steps.map((s) => ({ ...s, note: '', visual: { arrays: [] }, calls: undefined }));
    const steps = withCalls(code, 'f', plain, [2], py);
    const p = stepInto(steps, placeAt(1));
    expect(stepsAt(steps, p).map((s) => s.note)).toEqual(['Call ok(x = 2).', 'Return True.', 'ok returns True.']);
    expect(justLeft(steps, stepOut(p))?.returned).toBe(true);
  });

  it('keeps the main steps of every solution', () => {
    const wrong: string[] = [];
    let entered = 0;
    for (const p of problems)
      for (const s of p.solutions) {
        if (!s.python) continue;
        for (const c of runPythonSolution(py, s.python).cases) {
          const again = py.trace(s.python.code, s.python.functionName, c.args!, true);
          if (again.steps.length !== c.steps.length || !again.steps.every((r, i) => r.line === c.steps[i].line)) wrong.push(`${p.id}/${s.name}/${c.name}`);
          else if (again.steps.some((r) => r.calls)) entered++;
        }
      }
    expect(wrong).toEqual([]);
    expect(entered).toBeGreaterThan(40);
  }, 60_000);
});
