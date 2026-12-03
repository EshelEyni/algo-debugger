import { describe, expect, it } from 'vitest';
import { evalExpr, syntaxError } from './evaluate';
import { executedLines, iterationRows, nextBreakpointStep } from './player';
import { tokenizeC } from './c-tokens';
import { validateAll, validateProblem } from './validate';
import { problems } from '../problems';
import { containsDuplicate } from '../problems/contains-duplicate';
import { validAnagram } from '../problems/valid-anagram';
import { solutionFile, viewOf, type Problem } from '../types/trace';
import { solutionKey } from '../debugger/progress';
import { LIMITS, fitColumns, resizePanel } from '../debugger/layout';
import { CATEGORIES, ROADMAP, toId } from '../problems/roadmap';
import { buildCatalog, matchEntry, neighbor, search, statusOf } from '../debugger/catalog';

const vars = { nums: [1, 2, 3, 3], numsSize: 4, i: 3 };

describe('evalExpr', () => {
  it('reads variables and array elements', () => {
    expect(evalExpr('i', vars)).toEqual({ ok: true, value: 3 });
    expect(evalExpr('nums[i]', vars)).toEqual({ ok: true, value: 3 });
    expect(evalExpr('nums[i - 1]', vars)).toEqual({ ok: true, value: 3 });
    expect(evalExpr('nums[0] + nums[1] * 2', vars)).toEqual({ ok: true, value: 5 });
  });

  it('compares like C', () => {
    expect(evalExpr('nums[i] == nums[i - 1]', vars)).toEqual({ ok: true, value: true });
    expect(evalExpr('i < numsSize && nums[0] != 1', vars)).toEqual({ ok: true, value: false });
    expect(evalExpr('7 / 2', vars)).toEqual({ ok: true, value: 3 });
    expect(evalExpr('-(1 + 2)', vars)).toEqual({ ok: true, value: -3 });
  });

  it('treats one-letter strings as C chars', () => {
    const chars = { s: ['r', 'a'], t: ['a', 'r'], i: 0, count: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] };
    expect(evalExpr("s[i] - 'a'", chars)).toEqual({ ok: true, value: 17 });
    expect(evalExpr("count[s[i] - 'a']", chars)).toEqual({ ok: true, value: 2 });
    expect(evalExpr("s[i] == 'r'", chars)).toEqual({ ok: true, value: true });
    expect(evalExpr('s[i] == t[i]', chars)).toEqual({ ok: true, value: false });
    expect(evalExpr("s[1] < 'b'", chars)).toEqual({ ok: true, value: true });
    expect(syntaxError("s[i] - 'ab'")).not.toBeNull();
  });

  it('reports scope, bounds and syntax errors', () => {
    expect(evalExpr('j', vars)).toMatchObject({ ok: false, kind: 'not-in-scope' });
    expect(evalExpr('nums[i + 1]', vars)).toMatchObject({ ok: false, kind: 'out-of-bounds' });
    expect(syntaxError('nums[i')).not.toBeNull();
    expect(syntaxError('nums[i] == nums[i - 1]')).toBeNull();
  });
});

const [sorting, hashSet] = containsDuplicate.solutions;

describe('player', () => {
  const steps = sorting.cases[0].steps;

  it('resumes to the next breakpoint line, or the end', () => {
    expect(steps[nextBreakpointStep(steps, 0, new Set([13]))].line).toBe(13);
    expect(nextBreakpointStep(steps, 0, new Set())).toBe(steps.length - 1);
  });

  it('builds one row per reached iteration', () => {
    const rows = iterationRows(steps, steps.length - 1, sorting.iterationColumns);
    expect(rows.map((r) => r.iteration)).toEqual([1, 2, 3]);
    expect(rows[2].values[3]).toEqual({ ok: true, value: true });
    expect(iterationRows(steps, 0, ['i'])).toEqual([]);
  });

  it('marks lines that already ran', () => {
    expect([...executedLines(steps, 2)]).toEqual([10, 11]);
  });
});

describe('tokenizeC', () => {
  it('gives identifiers a hover expression', () => {
    const line = tokenizeC('if (nums[i] == nums[i - 1]) {')[0];
    const idents = line.filter((t) => t.type === 'ident').map((t) => t.hover);
    expect(idents).toEqual(['nums[i]', 'i', 'nums[i - 1]', 'i']);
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
    expect(statusOf(byTitle('Two Sum'), new Set())).toBe('missing');
  });

  it('lists a problem file that is not on the roadmap at the end', () => {
    const extra: Problem = { ...structuredClone(containsDuplicate), id: 'my-extra', title: 'My Extra', category: 'Extras' };
    const c = buildCatalog([containsDuplicate, extra]);
    expect(c.entries.at(-1)).toMatchObject({ id: 'my-extra', num: null });
    expect(c.categories.at(-1)).toBe('Extras');
  });

  it('skips problems without a file for previous / next', () => {
    const alone = buildCatalog([containsDuplicate]);
    expect(neighbor(alone, 'contains-duplicate', 1)).toBeUndefined();
    expect(neighbor(alone, 'contains-duplicate', -1)).toBeUndefined();
    expect(neighbor(catalog, 'contains-duplicate', 1)?.id).toBe('valid-anagram');
    const c = buildCatalog([containsDuplicate, { ...structuredClone(containsDuplicate), id: 'reverse-linked-list' }]);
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
  it('have no validation errors', () => {
    const errors = validateAll(problems).filter((r) => r.issue.level === 'error');
    expect(errors).toEqual([]);
  });

  it('catches common mistakes', () => {
    const broken: Problem = structuredClone(containsDuplicate);
    const cases = broken.solutions[0].cases;
    cases[0].steps[0].line = 99;
    cases[0].expected = false;
    cases[0].steps[1].visual.arrays[0].pointers = [{ name: 'i', index: 9 }];
    const issues = validateProblem(broken);
    const messages = issues.map((i) => i.message);
    expect(messages.some((m) => m.includes('outside the code'))).toBe(true);
    expect(messages.some((m) => m.includes('expected is false'))).toBe(true);
    expect(messages.some((m) => m.includes('pointer "i"'))).toBe(true);
    // With several solutions, each message says which solution it is about.
    expect(issues.every((i) => i.where.startsWith('solution "Sorting", '))).toBe(true);
  });

  it('catches solution mistakes', () => {
    const none: Problem = { ...structuredClone(containsDuplicate), solutions: [] };
    expect(validateProblem(none).map((i) => i.message)).toContain('Add at least one solution.');

    const twins: Problem = structuredClone(containsDuplicate);
    twins.solutions[1].name = 'sorting';
    expect(validateProblem(twins).some((i) => i.message.includes('same file name (sorting.c)'))).toBe(true);
  });
});

describe('solutions', () => {
  it('contains-duplicate has a sorting and a hash-set solution with no warnings', () => {
    expect(containsDuplicate.solutions.map((s) => s.name)).toEqual(['Sorting', 'Hash set']);
    expect(validateProblem(containsDuplicate)).toEqual([]);
  });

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
    expect(containsDuplicate.solutions.map(solutionFile)).toEqual(['sorting.c', 'hash_set.c']);
    expect(solutionFile({ ...hashSet, name: 'Two pointers (in place)' })).toBe('two_pointers_in_place.c');
    expect(solutionKey('contains-duplicate', 0)).toBe('contains-duplicate');
    expect(solutionKey('contains-duplicate', 1)).toBe('contains-duplicate/1');
  });

  it('every solution returns the right answer for its inputs', () => {
    for (const s of containsDuplicate.solutions) {
      for (const c of s.cases) {
        const nums = c.steps[0].vars.nums as number[];
        expect(c.expected).toBe(new Set(nums).size !== nums.length);
        expect(c.steps[c.steps.length - 1].returned).toBe(c.expected);
      }
    }
  });

  it('the hash-set run follows open addressing', () => {
    for (const c of hashSet.cases) {
      const nums = c.steps[0].vars.nums as number[];
      const cap = nums.length * 2;
      for (const st of c.steps) {
        const { keys, used, h, i } = st.vars as { keys?: number[]; used?: boolean[]; h?: number; i?: number };
        // Right after hashing (line 11, first check of an iteration), h is the C hash of nums[i].
        if (st.line === 10 && i !== undefined) {
          const next = c.steps[c.steps.indexOf(st) + 1];
          expect(next.vars.h).toBe((((nums[i] % cap) + cap) % cap));
        }
        // keys only holds values from nums, and only in used slots. On line 19 the slot is
        // already marked used but its value is stored by that line, so keys[h] is still 0.
        if (keys && used) {
          keys.forEach((k, slot) => {
            if (used[slot] && !(st.line === 19 && slot === h)) expect(nums).toContain(k);
            else expect(k).toBe(0);
          });
        }
        if (h !== undefined) expect(h).toBeGreaterThanOrEqual(0);
      }
    }
    // The collision case really probes: slot 3 is taken, so 11 lands in slot 4.
    const collision = hashSet.cases.find((c) => c.name === 'Collision')!;
    expect(collision.steps.some((s) => s.line === 12)).toBe(true);
    const last = collision.steps[collision.steps.length - 1].vars;
    expect((last.keys as number[]).slice(3, 5)).toEqual([3, 11]);
    // The wrap-around case probes from the last slot back to slot 0.
    const wrap = hashSet.cases.find((c) => c.name === 'Negative and wrap-around')!;
    expect((wrap.steps[wrap.steps.length - 1].vars.keys as number[])[0]).toBe(5);
  });

  it('builds iteration rows for the hash-set run', () => {
    const steps = hashSet.cases[0].steps;
    const rows = iterationRows(steps, steps.length - 1, hashSet.iterationColumns);
    expect(rows.map((r) => r.iteration)).toEqual([1, 2, 3, 4]);
    // Iteration 4 finds the second 3 in slot 3 and sets found.
    expect(rows[3].values).toEqual([
      { ok: true, value: 3 },
      { ok: true, value: 3 },
      { ok: true, value: 3 },
      { ok: true, value: true },
    ]);
  });
});

describe('valid-anagram', () => {
  const [sorting, countArray] = validAnagram.solutions;
  const sorted = (a: string[]) => [...a].sort().join('');

  it('has a sorting and a count-array solution with no warnings', () => {
    expect(validAnagram.solutions.map((s) => s.name)).toEqual(['Sorting', 'Count array']);
    expect(validateProblem(validAnagram)).toEqual([]);
  });

  it('every solution returns the right answer for its inputs', () => {
    for (const s of validAnagram.solutions) {
      for (const c of s.cases) {
        const { s: a, t: b } = c.steps[0].vars as { s: string[]; t: string[] };
        expect(c.expected).toBe(sorted(a) === sorted(b));
        expect(c.steps[c.steps.length - 1].returned).toBe(c.expected);
      }
    }
  });

  it('the sorting run sorts both strings before the loop', () => {
    for (const c of sorting.cases) {
      const { s: a, t: b } = c.steps[0].vars as { s: string[]; t: string[] };
      for (const st of c.steps.filter((x) => x.line >= 16)) {
        expect((st.vars.s as string[]).join('')).toBe(sorted(a));
        expect((st.vars.t as string[]).join('')).toBe(sorted(b));
      }
    }
  });

  it('the count-array run counts letters like the C code', () => {
    for (const c of countArray.cases) {
      const { s: a, t: b } = c.steps[0].vars as { s: string[]; t: string[] };
      for (const st of c.steps) {
        const { count, i } = st.vars as { count?: number[]; i?: number };
        if (!count) continue;
        expect(count).toHaveLength(26);
        // Before line 11 runs, count holds the letters s[0] .. s[i - 1].
        if (st.line === 10 || st.line === 11) {
          const want = Array(26).fill(0);
          for (const ch of a.slice(0, i)) want[ch.charCodeAt(0) - 97]++;
          expect(count).toEqual(want);
        }
        // Before line 14 runs, the letters t[0] .. t[i - 1] are already subtracted.
        if (st.line === 14) {
          const want = Array(26).fill(0);
          for (const ch of a) want[ch.charCodeAt(0) - 97]++;
          for (const ch of b.slice(0, i)) want[ch.charCodeAt(0) - 97]--;
          expect(count).toEqual(want);
        }
        // The visual count array always matches vars, with letters under the cells.
        const visual = st.visual.arrays.find((x) => x.id === 'count')!;
        expect(visual.values).toEqual(count);
        expect(visual.indexLabels?.join('')).toBe('abcdefghijklmnopqrstuvwxyz');
      }
    }
    // Example 2 stops early: 'm' is in t but not in s.
    const ex2 = countArray.cases.find((c) => c.name === 'Example 2')!;
    const last = ex2.steps[ex2.steps.length - 1].vars.count as number[];
    expect(last[12]).toBe(-1);
  });
});
