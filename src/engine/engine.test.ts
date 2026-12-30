import { describe, expect, it } from 'vitest';
import { evalExpr, syntaxError } from './evaluate';
import { executedLines, iterationRows } from './player';
import {
  canStepInto,
  justLeft,
  nextBreakpoint,
  placeAt,
  playNext,
  stepBack,
  stepInto,
  stepOut,
  stepOver,
  stepsAt,
  withCalls,
} from './calls';
import { validPalindrome } from '../problems/valid-palindrome';
import { tokenizeJs } from './js-tokens';
import { childEntries, className, EntriesList, formatValue, MapEntry, nestedLines, sameValue } from './format';
import { instrument, objectId, trace, MAX_STEPS } from './tracer';
import { defineProblem, describeChanges, occurrenceIds } from './runner';
import { validateAll, validateProblem } from './validate';
import { problems } from '../problems';
import { containsDuplicate } from '../problems/contains-duplicate';
import { validAnagram } from '../problems/valid-anagram';
import { twoSum } from '../problems/two-sum';
import { groupAnagrams } from '../problems/group-anagrams';
import { productOfArrayExceptSelf } from '../problems/product-of-array-except-self';
import { validSudoku } from '../problems/valid-sudoku';
import { encodeAndDecodeStrings } from '../problems/encode-and-decode-strings';
import { reverseLinkedList } from '../problems/reverse-linked-list';
import { reorderList } from '../problems/reorder-list';
import { copyListWithRandomPointer } from '../problems/copy-list-with-random-pointer';
import { list, randomList, toArray } from '../problems/linked';
import { adjGraph } from '../problems/graphs';
import { tree } from '../problems/trees';
import { cloneGraph } from '../problems/clone-graph';
import { wallsAndGates } from '../problems/walls-and-gates';
import { courseScheduleII } from '../problems/course-schedule-ii';
import { solutionFile, viewOf, type Problem, type SolutionSource } from '../types/trace';
import { solutionKey } from '../debugger/progress';
import { inOrder, moveKey } from '../debugger/dragOrder';
import { LIMITS, fitColumns, resizePanel } from '../debugger/layout';
import { CATEGORIES, ROADMAP, toId } from '../problems/roadmap';
import { buildCatalog, matchEntry, neighbor, search, statusOf } from '../debugger/catalog';

const vars = { nums: [1, 2, 3, 3], i: 3, seen: new Set([1, 2]), count: new Map([['a', 2]]) };

/** A deep copy that a test may break. The Python version holds functions, which can't be copied, so it is left out. */
const copyOf = (p: Problem): Problem =>
  structuredClone({ ...p, solutions: p.solutions.map(({ python: _python, ...rest }) => rest) });

describe('evalExpr', () => {
  it('evaluates real JavaScript against the step variables', () => {
    expect(evalExpr('i', vars)).toEqual({ ok: true, value: 3 });
    expect(evalExpr('nums[i - 1]', vars)).toEqual({ ok: true, value: 3 });
    expect(evalExpr('nums.length', vars)).toEqual({ ok: true, value: 4 });
    expect(evalExpr('nums[i] === nums[i - 1]', vars)).toEqual({ ok: true, value: true });
    expect(evalExpr('seen.has(2)', vars)).toEqual({ ok: true, value: true });
    expect(evalExpr("count.get('a')", vars)).toEqual({ ok: true, value: 2 });
    expect(evalExpr('Math.max(...nums)', vars)).toEqual({ ok: true, value: 3 });
    // JS, not C: 7 / 2 is 3.5, and reading past the end gives undefined.
    expect(evalExpr('7 / 2', vars)).toEqual({ ok: true, value: 3.5 });
    expect(evalExpr('nums[10]', vars)).toEqual({ ok: true, value: undefined });
  });

  it('never changes the recorded values', () => {
    expect(evalExpr('nums.reverse()', vars)).toEqual({ ok: true, value: [3, 3, 2, 1] });
    expect(evalExpr('i = 99', vars)).toEqual({ ok: true, value: 99 });
    expect(vars.nums).toEqual([1, 2, 3, 3]);
    expect(vars.i).toBe(3);
  });

  it('reports scope, runtime and syntax errors', () => {
    expect(evalExpr('j', vars)).toMatchObject({ ok: false, kind: 'not-in-scope' });
    expect(evalExpr('nums.nope()', vars)).toMatchObject({ ok: false, kind: 'error' });
    expect(syntaxError('nums[i')).not.toBeNull();
    expect(syntaxError('nums[i] === nums[i - 1]')).toBeNull();
  });
});

describe('watch order', () => {
  const rows = (keys: string) => [...keys].map((key) => ({ key }));

  it('uses the saved order, with new rows at the end and removed rows ignored', () => {
    expect(inOrder(rows('abcd'), ['c', 'x', 'a']).map((r) => r.key).join('')).toBe('cabd');
    expect(inOrder(rows('abc'), []).map((r) => r.key).join('')).toBe('abc');
  });

  it('moves a row up, down and to its own place', () => {
    expect(moveKey(['a', 'b', 'c'], 'c', 0)).toEqual(['c', 'a', 'b']);
    expect(moveKey(['a', 'b', 'c'], 'a', 2)).toEqual(['b', 'c', 'a']);
    expect(moveKey(['a', 'b', 'c'], 'b', 1)).toEqual(['a', 'b', 'c']);
  });
});

describe('nestedLines', () => {
  it('gives each inner array its own row', () => {
    expect(nestedLines('board = [["1", "."], ["[", ","]], k = 2')).toBe(
      'board = [\n  ["1", "."],\n  ["[", ","]\n],\nk = 2',
    );
    expect(nestedLines("a = [[[1, 2], [3]], []]")).toBe('a = [\n  [\n    [1, 2],\n    [3]\n  ],\n  []\n]');
  });

  it('leaves text without nested arrays as it is', () => {
    for (const text of ['nums = [1, 2, 3], target = 7', 's = "[[a], [b]]"', '[]', 'Map(1) {"a" => [1, 2]}', "it's [1]"]) {
      expect(nestedLines(text)).toBe(text);
    }
  });

  it('changes only the line breaks, for every test case', () => {
    for (const p of problems) {
      for (const c of p.solutions[0].cases) {
        const joined = nestedLines(c.input).replace(/,\n */g, ', ').replace(/\n */g, '');
        expect(joined).toBe(c.input);
      }
    }
  });
});

describe('tracer', () => {
  const code = `function sumEven(nums) {
    let total = 0;
    for (let i = 0; i < nums.length; i++) {
        if (nums[i] % 2 === 0) {
            total += nums[i];
        }
    }
    return total;
}`;
  const inst = instrument(code, 'sumEven');
  const run = trace(inst, [[1, 2, 4]]);

  it('records one step per line that runs, with the real values', () => {
    expect(run.error).toBeUndefined();
    expect(run.returned).toBe(6);
    expect(run.steps.map((s) => `${s.line} ${s.kind}`)).toEqual([
      '1 call',
      '2 line',
      '3 loop', '4 test', // i = 0: 1 is odd
      '3 loop', '4 test', '5 line', // i = 1: 2 is even
      '3 loop', '4 test', '5 line', // i = 2: 4 is even
      '3 loop', // i = 3: the loop ends
      '8 line',
      '9 end',
    ]);
  });

  it('marks loop checks, if results and iterations', () => {
    const loops = run.steps.filter((s) => s.kind === 'loop');
    expect(loops.map((s) => [s.cond, s.iteration, s.vars.i])).toEqual([
      [true, 1, 0],
      [true, 2, 1],
      [true, 3, 2],
      [false, undefined, 3],
    ]);
    expect(run.steps.filter((s) => s.kind === 'test').map((s) => s.cond)).toEqual([false, true, true]);
  });

  it('keeps each step a copy, and drops variables that left scope', () => {
    const totals = run.steps.filter((s) => 'total' in s.vars).map((s) => s.vars.total);
    expect(totals).toEqual([0, 0, 0, 0, 0, 2, 2, 2, 6, 6, 6]);
    expect('total' in run.steps[1].vars).toBe(false); // before `let total` runs
    expect(Object.keys(run.steps.at(-1)!.vars)).toEqual(['nums', 'total']); // i is gone
  });

  it('steps through for...of, break and unbraced bodies', () => {
    const src = `function firstNeg(xs) {
    for (const x of xs)
        if (x < 0) return x;
    return null;
}`;
    const r = trace(instrument(src, 'firstNeg'), [[3, -1, 5]]);
    expect(r.returned).toBe(-1);
    expect(r.steps.filter((s) => s.kind === 'loop').map((s) => s.vars.x)).toEqual([3, -1]);
    const none = trace(instrument(src, 'firstNeg'), [[1]]);
    expect(none.returned).toBe(null);
    expect(none.steps.filter((s) => s.kind === 'loop').map((s) => s.cond)).toEqual([true, false]);
  });

  it('does not change the test inputs', () => {
    const args = [[3, 1, 2]];
    trace(instrument('function f(a) {\n    a.sort();\n    return a;\n}', 'f'), args);
    expect(args[0]).toEqual([3, 1, 2]);
  });

  it('reports errors and endless loops', () => {
    expect(() => instrument('function f( {', 'f')).toThrow(/syntax error/);
    expect(() => instrument('function g() {}', 'f')).toThrow(/no top-level/);
    const boom = trace(instrument('function f(a) {\n    return a.nope();\n}', 'f'), [[1]]);
    expect(boom.error).toMatch(/TypeError/);
    const loop = trace(instrument('function f() {\n    while (true) {\n        let x = 1;\n    }\n}', 'f'), []);
    expect(loop.error).toMatch(String(MAX_STEPS));
  });
});

describe('runner', () => {
  it('describes what changed between two steps', () => {
    expect(describeChanges({ i: 1, a: [1, 2] }, { i: 2, a: [1, 5], b: 'x' })).toEqual(['i: 1 → 2', 'a[1]: 2 → 5', 'b = "x"']);
    expect(describeChanges({ s: new Set([1]) }, { s: new Set([1, 2]) })).toEqual(['s: added 2']);
    expect(describeChanges({ m: new Map([['a', 1]]) }, { m: new Map([['a', 2]]) })).toEqual(['m: "a" 1 → 2']);
  });

  it('gives equal values different ids, so sorted cells can slide', () => {
    expect(occurrenceIds([3, 1, 3])).toEqual(['3', '1', '3#2']);
  });

  it('turns a wrong answer or a crash into a test-case error', () => {
    const base: SolutionSource = {
      name: 'Plus one',
      code: 'function f(x) {\n    return x + 1;\n}',
      functionName: 'f',
      watch: [],
      iterationColumns: [],
      cases: [{ name: 'Wrong', args: [1], expected: 3 }],
      visualize: () => ({ arrays: [] }),
    };
    const p = defineProblem({ id: 'two-sum', title: 'Two Sum', difficulty: 'Easy', category: 'Arrays & Hashing', description: '', solutions: [base] });
    expect(validateProblem(p).map((i) => i.message)).toContain('The code returned 2, but expected is 3.');
    const crash = defineProblem({ ...p, solutions: [{ ...base, code: 'function f(x) {\n    return x.y.z;\n}' }] });
    expect(validateProblem(crash)[0].message).toMatch(/TypeError/);
  });
});

const [sorting, hashSet] = containsDuplicate.solutions;

describe('player', () => {
  const steps = sorting.cases[0].steps;

  it('resumes to the next breakpoint line, or the end', () => {
    expect(steps[nextBreakpoint(steps, placeAt(0), new Set([4]))[0].step].line).toBe(4);
    expect(nextBreakpoint(steps, placeAt(0), new Set())).toEqual(placeAt(steps.length - 1));
  });

  it('builds one row per reached iteration', () => {
    const rows = iterationRows(steps, steps.length - 1, sorting.iterationColumns);
    expect(rows.map((r) => r.iteration)).toEqual([1, 2, 3]);
    expect(rows[2].values[3]).toEqual({ ok: true, value: true });
    expect(iterationRows(steps, 0, ['i'])).toEqual([]);
  });

  it('marks lines that already ran', () => {
    expect([...executedLines(steps, 2)]).toEqual([1, 2]);
  });
});

describe('tokenizeJs', () => {
  it('gives variables, properties and method calls a hover expression', () => {
    const line = tokenizeJs('if (nums[i] === nums[i - 1] && seen.has(nums.length)) {')[0];
    const hovers = line.filter((t) => t.hover).map((t) => t.hover);
    expect(hovers).toEqual(['nums[i]', 'i', 'nums[i - 1]', 'i', 'seen', 'seen.has(nums.length)', 'nums', 'nums.length']);
    const types = tokenizeJs('const seen = new Set();')[0].filter((t) => t.type !== 'space').map((t) => t.type);
    expect(types).toEqual(['keyword', 'ident', 'punct', 'keyword', 'func', 'punct', 'punct', 'punct']);
  });
});

describe('panel layout', () => {
  const limits = LIMITS.left; // min 200, max 640, collapse below 130, rail 30
  const open = { size: 280, collapsed: false };

  it('resizes within the limits', () => {
    expect(resizePanel(open, 350, limits)).toEqual({ size: 350, collapsed: false });
    expect(resizePanel(open, 150, limits)).toEqual({ size: 200, collapsed: false });
    expect(resizePanel(open, 900, limits)).toEqual({ size: 640, collapsed: false });
    expect(resizePanel(open, 500, limits, 420)).toEqual({ size: 420, collapsed: false });
  });

  it('collapses when dragged small, and keeps the old size for reopening', () => {
    expect(resizePanel(open, 100, limits)).toEqual({ size: 280, collapsed: true });
    // Dragging a collapsed rail (30 px) out by 200 px opens it again.
    expect(resizePanel({ size: 280, collapsed: true }, 30 + 200, limits)).toEqual({ size: 230, collapsed: false });
  });

  it('shrinks side panels to fit narrow windows', () => {
    expect(fitColumns(300, 300, 800)).toEqual([300, 300]);
    expect(fitColumns(300, 300, 400)).toEqual([200, 200]);
  });
});

describe('roadmap', () => {
  it('lists 150 problems in 18 topics, with unique ids', () => {
    expect(ROADMAP).toHaveLength(150);
    expect(CATEGORIES).toHaveLength(18);
    expect(new Set(ROADMAP.map((r) => r.id)).size).toBe(150);
    expect(ROADMAP.map((r) => r.num)).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
  });

  it('builds ids from titles', () => {
    expect(toId('Two Sum II - Input Array Is Sorted')).toBe('two-sum-ii-input-array-is-sorted');
    expect(toId('Pow(x, n)')).toBe('pow-x-n');
    expect(toId('Implement Trie (Prefix Tree)')).toBe('implement-trie-prefix-tree');
  });
});

describe('catalog', () => {
  const catalog = buildCatalog(problems);
  const byTitle = (t: string) => catalog.entries.find((e) => e.title === t)!;

  it('joins the roadmap with the problem files', () => {
    expect(catalog.entries).toHaveLength(150);
    expect(byTitle('Contains Duplicate').problem).toBe(containsDuplicate);
    expect(statusOf(byTitle('Contains Duplicate'), new Set())).toBe('ready');
    expect(statusOf(byTitle('Contains Duplicate'), new Set(['contains-duplicate']))).toBe('studied');
    expect(statusOf(byTitle('Two Sum'), new Set())).toBe('ready');
    expect(statusOf(byTitle('Group Anagrams'), new Set())).toBe('ready');
    expect(statusOf(byTitle('Reverse Linked List'), new Set())).toBe('ready');
    expect(statusOf(byTitle('Invert Binary Tree'), new Set())).toBe('ready');
    expect(statusOf(buildCatalog([]).entries[0], new Set())).toBe('missing');
  });

  it('has a problem file for every roadmap entry', () => {
    expect(catalog.entries.filter((e) => !e.problem).map((e) => e.title)).toEqual([]);
  });

  it('every problem file matches its roadmap entry: id, category and difficulty', () => {
    for (const p of problems) {
      const e = catalog.entries.find((x) => x.problem === p);
      expect(e?.num, p.id).not.toBeNull();
      expect(e?.id).toBe(p.id);
      expect(e?.category).toBe(p.category);
      expect(e?.difficulty).toBe(p.difficulty);
    }
  });

  it('lists a problem file that is not on the roadmap at the end', () => {
    const extra: Problem = { ...copyOf(containsDuplicate), id: 'my-extra', title: 'My Extra', category: 'Extras' };
    const c = buildCatalog([containsDuplicate, extra]);
    expect(c.entries.at(-1)).toMatchObject({ id: 'my-extra', num: null });
    expect(c.categories.at(-1)).toBe('Extras');
  });

  it('skips problems without a file for previous / next', () => {
    const alone = buildCatalog([containsDuplicate]);
    expect(neighbor(alone, 'contains-duplicate', 1)).toBeUndefined();
    expect(neighbor(alone, 'contains-duplicate', -1)).toBeUndefined();
    expect(neighbor(catalog, 'contains-duplicate', 1)?.id).toBe('valid-anagram');
    const c = buildCatalog([containsDuplicate, { ...copyOf(containsDuplicate), id: 'reverse-linked-list' }]);
    expect(neighbor(c, 'contains-duplicate', 1)?.id).toBe('reverse-linked-list');
    expect(neighbor(c, 'reverse-linked-list', -1)?.id).toBe('contains-duplicate');
  });

  it('searches by name, letters, number, topic and difficulty', () => {
    const first = (q: string) => search(catalog.entries, q)[0]?.entry.title;
    expect(first('contains')).toBe('Contains Duplicate');
    expect(first('lcs')).toBe('Longest Common Subsequence');
    expect(first('#3')).toBe('Two Sum');
    expect(search(catalog.entries, 'hard tree').map((r) => r.entry.title)).toEqual([
      'Binary Tree Maximum Path Sum',
      'Serialize and Deserialize Binary Tree',
    ]);
    // "lis" is a real substring of "List", so those come first. The initials still match.
    expect(search(catalog.entries, 'lis').map((r) => r.entry.title)).toContain('Longest Increasing Subsequence');
    expect(search(catalog.entries, 'zzzz')).toEqual([]);
  });

  it('marks the matched letters', () => {
    expect(matchEntry(byTitle('Two Sum'), 'sum')?.hits).toEqual([4, 5, 6]);
  });
});

describe('problems', () => {
  it('have no validation errors or warnings', () => {
    expect(validateAll(problems)).toEqual([]);
  });

  it('catches visual mistakes', () => {
    const broken: Problem = copyOf(containsDuplicate);
    broken.solutions[0].cases[0].steps[1].visual.arrays[0].pointers = [{ name: 'i', index: 9 }];
    const issues = validateProblem(broken);
    expect(issues.some((i) => i.message.includes('pointer "i"'))).toBe(true);
    // With several solutions, each message says which solution it is about.
    expect(issues.every((i) => i.where.startsWith('solution "Sorting", '))).toBe(true);
  });

  it('catches solution mistakes', () => {
    const none: Problem = { ...copyOf(containsDuplicate), solutions: [] };
    expect(validateProblem(none).map((i) => i.message)).toContain('Add at least one solution.');

    const twins: Problem = copyOf(containsDuplicate);
    twins.solutions[1].name = 'sorting';
    expect(validateProblem(twins).some((i) => i.message.includes('same file name (sorting.js)'))).toBe(true);
  });
});

describe('solutions', () => {
  it('joins a problem with one solution', () => {
    const view = viewOf(containsDuplicate, 1);
    expect(view.id).toBe('contains-duplicate');
    expect(view.name).toBe('Hash set');
    expect(view.code).toBe(hashSet.code);
    expect(view.solutionIndex).toBe(1);
    // An unknown index falls back to the first solution.
    expect(viewOf(containsDuplicate, 7).solutionIndex).toBe(0);
    expect(viewOf(containsDuplicate, -1).name).toBe('Sorting');
  });

  it('names solution files and storage keys', () => {
    expect(containsDuplicate.solutions.map(solutionFile)).toEqual(['sorting.js', 'hash_set.js']);
    expect(solutionFile({ name: 'Two pointers (in place)' })).toBe('two_pointers_in_place.js');
    expect(solutionKey('contains-duplicate', 0)).toBe('contains-duplicate');
    expect(solutionKey('contains-duplicate', 1)).toBe('contains-duplicate/1');
  });

  it('contains-duplicate: every run returns the right answer', () => {
    expect(containsDuplicate.solutions.map((s) => s.name)).toEqual(['Sorting', 'Hash set']);
    for (const s of containsDuplicate.solutions) {
      for (const c of s.cases) {
        const nums = c.steps[0].vars.nums as number[];
        expect(c.expected).toBe(new Set(nums).size !== nums.length);
        expect(c.steps.at(-1)!.returned).toBe(c.expected);
      }
    }
  });

  it('contains-duplicate: the Set grows by one value per pass', () => {
    const steps = hashSet.cases[1].steps; // [1, 2, 3, 4]: no duplicate
    const sizes = steps.filter((s) => s.kind === 'loop' && s.cond).map((s) => (s.vars.seen as Set<number>).size);
    expect(sizes).toEqual([0, 1, 2, 3]);
    const rows = iterationRows(steps, steps.length - 1, hashSet.iterationColumns);
    expect(rows.map((r) => r.values[0])).toEqual([1, 2, 3, 4].map((value) => ({ ok: true, value })));
  });

  it('valid-anagram: every run returns the right answer', () => {
    expect(validAnagram.solutions.map((s) => s.name)).toEqual(['Sorting', 'Hash map']);
    const sorted = (x: string) => [...x].sort().join('');
    for (const s of validAnagram.solutions) {
      for (const c of s.cases) {
        const { s: a, t: b } = c.steps[0].vars as { s: string; t: string };
        expect(c.expected).toBe(sorted(a) === sorted(b));
        expect(c.steps.at(-1)!.returned).toBe(c.expected);
      }
    }
  });

  it('valid-anagram: the Map counts the letters of s', () => {
    const [, hashMap] = validAnagram.solutions;
    const ex1 = hashMap.cases[0]; // racecar / carrace
    const afterFirstLoop = ex1.steps.find((s) => s.kind === 'loop' && s.line === 6 && !s.cond)!;
    expect(afterFirstLoop.vars.count).toEqual(new Map([['r', 2], ['a', 2], ['c', 2], ['e', 1]]));
    const visual = afterFirstLoop.visual.arrays.find((a) => a.id === 'count')!;
    expect(visual.indexLabels).toEqual(['r', 'a', 'c', 'e']);
    // Example 2 stops at "m": no count left for it.
    const ex2 = hashMap.cases[1];
    expect(ex2.steps.at(-2)!.vars.c).toBe('m');
  });

  it('two-sum: every run returns a correct pair', () => {
    expect(twoSum.solutions.map((s) => s.name)).toEqual(['Brute force', 'Hash map']);
    for (const s of twoSum.solutions) {
      for (const c of s.cases) {
        const { nums, target } = c.steps[0].vars as { nums: number[]; target: number };
        const [a, b] = c.steps.at(-1)!.returned as number[];
        expect(a).toBeLessThan(b);
        expect(nums[a] + nums[b]).toBe(target);
      }
    }
  });

  it('two-sum: brute force numbers only the outer loop passes', () => {
    const [brute] = twoSum.solutions;
    const steps = brute.cases[3].steps; // [3, 1, 9, 4], target 7: found at i = 0, j = 3
    const inner = steps.filter((s) => s.kind === 'loop' && s.line === 3);
    expect(inner.map((s) => [s.vars.j, s.iteration])).toEqual([
      [1, 1],
      [2, 1],
      [3, 1],
    ]);
  });
  it('group-anagrams: both solutions return the same groups', () => {
    expect(groupAnagrams.solutions.map((s) => s.name)).toEqual(['Sorting', 'Count array']);
    for (const s of groupAnagrams.solutions) {
      expect(s.cases[0].steps.at(-1)!.returned).toEqual([['act', 'cat'], ['pots', 'tops', 'stop'], ['hat']]);
      expect(s.cases[2].steps.at(-1)!.returned).toEqual([['']]);
    }
  });

  it('group-anagrams: the inner letter loop keeps the outer iteration', () => {
    const [, count] = groupAnagrams.solutions;
    const inner = count.cases[0].steps.filter((s) => s.kind === 'loop' && s.line === 5 && s.cond);
    expect(inner.slice(0, 4).map((s) => [s.vars.c, s.iteration])).toEqual([
      ['a', 1],
      ['c', 1],
      ['t', 1],
      ['p', 2],
    ]);
  });
  it('product-of-array-except-self: -1 * 0 really gives -0, shown as -0 and equal to 0', () => {
    const [, outputOnly] = productOfArrayExceptSelf.solutions;
    const res = outputOnly.cases[1].steps.at(-1)!.returned as number[];
    expect(Object.is(res[2], -0)).toBe(true);
    expect(formatValue(res)).toBe('[0, -6, -0, -0, -0]');
    expect(sameValue(res, [0, -6, 0, 0, 0])).toBe(true);
  });

  it('valid-sudoku: example 2 stops at the second 1 in the top-left box', () => {
    for (const s of validSudoku.solutions) {
      const steps = s.cases[1].steps;
      expect(steps.at(-1)!.returned).toBe(false);
      const ret = steps.find((st) => st.line === 13)!; // return false
      expect([ret.vars.r, ret.vars.c]).toEqual([2, 2]);
    }
  });

  it('encode-and-decode-strings: decode undoes encode, even with a # inside a string', () => {
    const [encode, decode] = encodeAndDecodeStrings.solutions;
    expect(encode.cases[2].steps.at(-1)!.returned).toBe('3#a#b2#12');
    expect(decode.cases[2].steps.at(-1)!.returned).toEqual(['a#b', '12']);
  });

  it('linked lists: printed with arrows, cycles and random pointers are safe', () => {
    expect(formatValue(list([1, 2, 3]))).toBe('1 → 2 → 3 → null');
    expect(formatValue(list([]))).toBe('null');
    expect(formatValue(list([1, 2, 3], 1))).toContain('↺');
    expect(sameValue(list([1, 2, 3], 1), list([1, 2, 3], 1))).toBe(true);
    expect(sameValue(list([1, 2, 3], 1), list([1, 2, 3], 0))).toBe(false);
    expect(sameValue(randomList([[1, null], [2, 0]]), randomList([[1, null], [2, 1]]))).toBe(false);
    expect(describeChanges({ curr: list([1, 2]) }, { curr: list([2]) })).toEqual(['curr = 2 → null']);
  });

  it('reverse-linked-list: a node keeps its id, and variables share one copy per step', () => {
    const [, iterative] = reverseLinkedList.solutions;
    const steps = iterative.cases[0].steps;
    expect(toArray(steps.at(-1)!.returned!)).toEqual([3, 2, 1, 0]);
    const first = steps[0].vars.head as Record<string, unknown>;
    const last = steps.at(-1)!.vars;
    // Node 0 is the same node at the start and at the end (now the tail).
    const tail = (steps.at(-1)!.returned as Record<string, unknown>);
    let t = tail;
    while (t.next !== null) t = t.next as Record<string, unknown>;
    expect(objectId(t)).toBe(objectId(first));
    // head and prev point into the same copy, so following prev reaches the very object head is.
    expect(last.head).toBeDefined();
    let n = last.prev as Record<string, unknown>;
    while (n.next !== null) n = n.next as Record<string, unknown>;
    expect(n).toBe(last.head);
  });

  it('reorder-list: in place, so the answer is head after the call', () => {
    for (const s of reorderList.solutions) {
      expect(s.output).toBe('head');
      expect(toArray(s.cases[1].steps.at(-1)!.returned!)).toEqual([2, 10, 4, 8, 6]);
      expect(s.cases[1].steps.at(-1)!.note).toContain('head is now 2 → 10');
    }
  });

  it('copy-list-with-random-pointer: the copy has new nodes with the same structure', () => {
    for (const s of copyListWithRandomPointer.solutions) {
      const steps = s.cases[0].steps;
      const copy = steps.at(-1)!.returned!;
      expect(sameValue(copy, randomList([[3, null], [7, 3], [4, 0], [5, 1]]))).toBe(true);
      expect(objectId(copy)).not.toBe(objectId(steps.at(-1)!.vars.head));
    }
  });

  it('graph nodes print as the node and its neighbors', () => {
    expect(formatValue(adjGraph([[2, 3], [1], [1]]))).toBe('Node 1 (2, 3)');
    expect(sameValue(adjGraph([[2], [1]]), adjGraph([[2], [1]]))).toBe(true);
    expect(sameValue(adjGraph([[2], [1, 3], [2]]), adjGraph([[2], [1], []]))).toBe(false);
  });

  it('clone-graph: Map captions follow node keys across steps', () => {
    const [, oneBfs] = cloneGraph.solutions;
    const notes = oneBfs.cases[0].steps.map((s) => s.note);
    expect(notes.some((n) => n.includes('copies: node 1 → Node 1 (2)'))).toBe(true);
    expect(notes.some((n) => n.includes('deleted'))).toBe(false);
  });

  it('walls-and-gates: the grid after the call is the answer', () => {
    for (const s of wallsAndGates.solutions) {
      expect(s.output).toBe('grid');
      expect(s.cases[1].steps.at(-1)!.returned).toEqual([[0, -1], [1, 2]]);
    }
  });

  it('course-schedule-ii: every order puts each prerequisite first', () => {
    for (const s of courseScheduleII.solutions) {
      for (const c of s.cases) {
        const order = c.steps.at(-1)!.returned as number[];
        if (!order.length) continue;
        const [n, pairs] = [c.steps[0].vars.numCourses as number, c.steps[0].vars.prerequisites as number[][]];
        expect(order.length).toBe(n);
        for (const [course, pre] of pairs) expect(order.indexOf(pre)).toBeLessThan(order.indexOf(course));
      }
    }
  });

  it('class names survive the copies, so values show as "ListNode {…}" like Chrome', () => {
    expect(className(list([1]))).toBe('ListNode');
    expect(className(tree([1, 2]))).toBe('TreeNode');
    expect(className(adjGraph([[2], [1]]))).toBe('Node');
    expect(className(randomList([[1, null]]))).toBe('Node');
    expect(className({ a: 1 })).toBeUndefined();
    expect(className([1])).toBeUndefined();
    // Every node in every step keeps its class, also the ones reached through next.
    const [, iterative] = reverseLinkedList.solutions;
    const head = iterative.cases[0].steps[0].vars.head as Record<string, unknown>;
    expect(className(head)).toBe('ListNode');
    expect(className(head.next)).toBe('ListNode');
    // Watch and hover evaluate on another copy: the class is kept there too.
    const r = evalExpr('head.next', iterative.cases[0].steps[0].vars);
    expect(r.ok && className(r.value)).toBe('ListNode');
    // A class the solution itself defines, like LIST_NODE in Add Two Numbers.
    const p = defineProblem({
      id: 'cls',
      title: 'cls',
      difficulty: 'Easy',
      category: 'Test',
      url: '',
      description: '',
      solutions: [
        {
          name: 'make',
          functionName: 'make',
          code: `function make() {
    const n = new Pair(1, 2);
    return n;
}
class Pair {
    constructor(a, b) {
        this.a = a;
        this.b = b;
    }
}`,
          approach: '',
          complexity: { time: '', space: '' },
          cases: [{ name: 'c', args: [], expected: { a: 1, b: 2 } }],
          visualize: () => ({ arrays: [] }),
        },
      ],
    } as unknown as Parameters<typeof defineProblem>[0]);
    expect(className(p.solutions[0].cases[0].steps.at(-1)!.returned)).toBe('Pair');
  });

  it('children are listed like Chrome: sorted names, length and size, [[Entries]]', () => {
    expect(childEntries(list([0, 1])).map((c) => c.name)).toEqual(['next', 'val']);
    expect(childEntries([5, 6])).toEqual([
      { name: '0', value: 5 },
      { name: '1', value: 6 },
      { name: 'length', value: 2, meta: true },
    ]);
    const set = childEntries(new Set([7]));
    expect(set.map((c) => c.name)).toEqual(['[[Entries]]', 'size']);
    expect(set[0].value).toBeInstanceOf(EntriesList);
    const entries = childEntries(childEntries(new Map([['a', 1]]))[0].value);
    expect(entries[0].value).toBeInstanceOf(MapEntry);
    expect(childEntries(entries[0].value)).toEqual([
      { name: 'key', value: 'a' },
      { name: 'value', value: 1 },
    ]);
    expect(childEntries({ b: 1, a: 2, 10: 3, 2: 4 }).map((c) => c.name)).toEqual(['2', '10', 'a', 'b']);
  });
});

describe('Watch with the functions of the solution', () => {
  it('calls the helpers of the open solution', () => {
    const s = validPalindrome.solutions[1].cases[0].steps.find((x) => x.line === 5)!;
    expect(evalExpr('isAlnum(s[l])', s.vars)).toEqual({ ok: true, value: true });
    expect(evalExpr('isAlnum(s[r])', s.vars)).toEqual({ ok: true, value: false });
    expect(evalExpr('isPalindrome("aba")', s.vars)).toEqual({ ok: true, value: true });
    expect(evalExpr('nope(s)', s.vars)).toMatchObject({ ok: false, kind: 'not-in-scope' });
  });

  it('stops a call that never ends', () => {
    const run = trace(instrument('function f(n) {\n    return n;\n}\nfunction g() {\n    while (true) {}\n}\nfunction h() {\n    return h();\n}', 'f'), [1]);
    expect(evalExpr('g()', run.steps[0].vars)).toMatchObject({ ok: false, kind: 'error', message: expect.stringMatching(/endless loop/) });
    expect(evalExpr('h()', run.steps[0].vars)).toMatchObject({ ok: false, kind: 'error' });
  });
});

describe('Step Into', () => {
  const sol = validPalindrome.solutions[1];
  const steps = withCalls(sol.code, sol.functionName, sol.cases[0].steps, sol.cases[0].args);
  const at = (p: ReturnType<typeof placeAt>) => stepsAt(steps, p)[p[p.length - 1].step];
  const check = placeAt(steps.findIndex((s) => s.line === 5));

  it('enters the helper that the line calls, and comes back', () => {
    expect(canStepInto(steps, check)).toBe(true);
    let p = stepInto(steps, check);
    expect(at(p)).toMatchObject({ line: 20, kind: 'call', vars: { c: 'W' }, callStack: ['isAlnum', 'isPalindrome'] });
    expect(stepBack(p)).toEqual(check);
    p = stepOver(steps, p);
    expect(at(p)).toMatchObject({ line: 21, note: 'Return true.' });
    expect(stepOut(p)).toEqual([{ step: check[0].step, done: 1 }]);
    p = stepOver(steps, stepOver(steps, p));
    expect(p).toEqual(stepOut([...check, { step: 0, done: 0 }]));
    expect(justLeft(steps, p)).toMatchObject({ name: 'isAlnum', returned: true });
    // Nothing left to enter, so the line runs.
    expect(stepInto(steps, p)).toEqual(placeAt(check[0].step + 1));
  });

  it('stops at a breakpoint inside a helper, and Play passes over helpers without one', () => {
    expect(at(nextBreakpoint(steps, placeAt(0), new Set([21]))).line).toBe(21);
    expect(playNext(steps, check, new Set())).toEqual({ place: placeAt(check[0].step + 1), hit: false });
    expect(playNext(steps, check, new Set([21])).hit).toBe(true);
  });

  const run = (code: string, args: Parameters<typeof trace>[1], fn = 'f') =>
    withCalls(code, fn, trace(instrument(code, fn), args).steps.map((s) => ({ ...s, note: '', visual: { arrays: [] }, calls: undefined })), args);

  it('puts the calls of a loop header on the step of that header', () => {
    const s = run('function f(n) {\n    for (let i = up(-1); i < n; i = up(i)) {\n        n;\n    }\n}\nfunction up(x) {\n    return x + 1;\n}', [2]);
    expect(s.filter((x) => x.calls).map((x) => [x.line, x.calls!.length])).toEqual([[2, 1], [2, 1], [2, 1]]);
  });

  it('records recursion, methods and arrow functions', () => {
    const rec = run('function f(n) {\n    const down = (k) => {\n        if (k > 0) return down(k - 1);\n        return n;\n    };\n    return down(2);\n}', [7]);
    let call = rec.find((x) => x.calls)!.calls![0];
    expect([call.name, call.returned, call.steps[0].vars.n]).toEqual(['down', 7, 7]);
    call = call.steps.find((x) => x.calls)!.calls![0];
    expect(call.steps[0].vars.k).toBe(1);
    expect(call.steps[0].callStack).toEqual(['down', 'down', 'f']);

    const cls = run('class Box {\n    constructor(v) { this.v = v; }\n    get() { return this.v; }\n}\nfunction f() {\n    const b = new Box(3);\n    const twice = (x) => x * 2;\n    return twice(b.get());\n}', []);
    expect(cls.flatMap((x) => x.calls ?? []).map((c) => [c.name, c.returned])).toEqual([
      ['Box.constructor', undefined],
      ['Box.get', 3],
      ['twice', 6],
    ]);
  });

  it('steps through the methods of a class, and makes its calls', () => {
    const code = [
      'class Counter {',
      '  constructor(start) {',
      '    this.n = start;',
      '  }',
      '  add(by) {',
      '    for (let i = 0; i < by; i++) this.n += 1;',
      '    return this.get();',
      '  }',
      '  get() {',
      '    return this.n;',
      '  }',
      '}',
    ].join('\n');
    const inst = instrument(code, 'Counter');
    const t = trace(inst, [['Counter', 'add', 'get'], [[5], [1], []]]);
    expect(t.error).toBeUndefined();
    expect(t.returned).toEqual([null, 6, 6]);
    // add() calls get(). That call is part of line 7, so its lines are not steps.
    expect(t.steps.map((s) => [s.line, s.kind, s.method?.index, s.iteration])).toEqual([
      [1, 'call', undefined, undefined],
      [2, 'call', 0, 1], [3, 'line', 0, 1], [4, 'end', 0, 1],
      [5, 'call', 1, 2], [6, 'loop', 1, 2], [6, 'line', 1, 2], [6, 'loop', 1, 2], [7, 'line', 1, 2], [8, 'end', 1, 2],
      [9, 'call', 2, 3], [10, 'line', 2, 3], [11, 'end', 2, 3],
      [12, 'end', undefined, undefined],
    ]);
    expect(t.steps[4].method).toEqual({ name: 'add', index: 1, results: [null] });
    expect(t.steps[9].method).toEqual({ name: 'add', index: 1, results: [null, 6], returned: 6 });
    expect(evalExpr('this.n + by', t.steps[4].vars)).toEqual({ ok: true, value: 6 });
    expect(evalExpr('this.n', t.steps[0].vars)).toMatchObject({ ok: false, kind: 'not-in-scope' });
    // Step Into goes inside get().
    const into = trace(instrument(code, 'Counter', true), [['Counter', 'add', 'get'], [[5], [1], []]]);
    expect(into.steps.map((s) => s.line)).toEqual(t.steps.map((s) => s.line));
    const call = into.steps[8].calls![0];
    expect(call.returned).toBe(6);
    expect(call.steps.map((s) => [s.line, s.kind])).toEqual([[9, 'call'], [10, 'line'], [11, 'end']]);
    expect(trace(inst, [['Counter', 'nope'], [[5], []]]).error).toContain('Counter has no method "nope"');
    expect(trace(inst, [['add'], [[5]]]).error).toContain('The first call must be "Counter"');
  });

  it('goes inside the methods that LRU Cache calls itself', () => {
    const { code, functionName, cases } = problems.find((p) => p.id === 'lru-cache')!.solutions[1];
    const inst = instrument(code, functionName, true);
    const t = trace(inst, cases[0].args!);
    const names = t.steps.filter((s) => s.method?.name === 'get').flatMap((s) => (s.calls ?? []).map((c) => inst.helpers[c.helper].name));
    expect(names).toContain('LRUCache.remove');
    expect(names).toContain('LRUCache.insert');
  });

  it('keeps the main steps of every solution, and finds the helpers', () => {
    const wrong: string[] = [];
    let entered = 0;
    for (const p of problems)
      for (const s of p.solutions)
        for (const c of s.cases) {
          const inst = instrument(s.code, s.functionName, true);
          if (!inst.helpers.length) continue;
          const again = trace(inst, c.args!);
          if (again.steps.length !== c.steps.length || !again.steps.every((r, i) => r.line === c.steps[i].line)) wrong.push(`${p.id}/${s.name}/${c.name}`);
          else if (again.steps.some((r) => r.calls)) entered++;
        }
    expect(wrong).toEqual([]);
    expect(entered).toBeGreaterThan(80);
  });
});

describe('the drawing of a line', () => {
  const steps = problems.find((p) => p.id === 'daily-temperatures')!.solutions[1].cases[0].steps;
  const drawn = (i: number, id: string) => steps[i].visual.arrays.find((a) => a.id === id)!;

  it('already shows what the line does, and keeps the variables of the step', () => {
    const pop = steps.findIndex((s) => s.line === 6);
    expect(drawn(pop, 'stack').values).toEqual((steps[pop].vars.stack as number[]).slice(0, -1));
    expect(steps[pop].after).toMatchObject({ j: (steps[pop].vars.stack as number[]).at(-1) });
    expect(drawn(pop + 1, 'res').values).toEqual(steps[pop + 2].vars.res);
  });

  it('marks a pushed item, and leaves i++ to the next loop check', () => {
    const push = steps.findIndex((s) => s.line === 9);
    expect(drawn(push, 'stack')).toMatchObject({ values: [0], cells: [{ index: 0, state: 'match' }] });
    expect(steps[push].after).toEqual({ stack: [0] });
    expect(drawn(push, 'temperatures').pointers).toMatchObject([{ name: 'i', index: 0 }]);
  });

  it('explains the action with the values from before the line', () => {
    const rpn = problems.find((p) => p.id === 'evaluate-reverse-polish-notation')!.solutions[0].cases[0].steps;
    const splice = rpn.find((s) => s.line === 18)!;
    const [a, b, op] = splice.vars.tokens as string[];
    expect(splice.visual.message!.text).toBe(`${a} ${op} ${b} = ${splice.vars.result}`);
    expect(splice.visual.arrays[0].values).toHaveLength((splice.vars.tokens as string[]).length - 2);
  });

  it('keeps a pointer of a block that ends on this line', () => {
    const tree = problems.find((p) => p.id === 'invert-binary-tree')!.solutions[0].cases[0].steps;
    const last = tree.findIndex((s, i) => s.kind === 'line' && 'node' in s.vars && tree[i + 1]?.kind === 'loop');
    expect(tree[last].visual.graphs![0].pointers).toMatchObject([{ name: 'node' }]);
  });
});
