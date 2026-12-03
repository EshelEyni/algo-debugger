import { describe, expect, it } from 'vitest';
import { evalExpr, syntaxError } from './evaluate';
import { executedLines, iterationRows, nextBreakpointStep } from './player';
import { tokenizeC } from './c-tokens';
import { validateAll, validateProblem } from './validate';
import { problems } from '../problems';
import { containsDuplicate } from '../problems/contains-duplicate';
import type { Problem } from '../types/trace';
import { LIMITS, fitColumns, resizePanel } from '../debugger/layout';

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

  it('reports scope, bounds and syntax errors', () => {
    expect(evalExpr('j', vars)).toMatchObject({ ok: false, kind: 'not-in-scope' });
    expect(evalExpr('nums[i + 1]', vars)).toMatchObject({ ok: false, kind: 'out-of-bounds' });
    expect(syntaxError('nums[i')).not.toBeNull();
    expect(syntaxError('nums[i] == nums[i - 1]')).toBeNull();
  });
});

describe('player', () => {
  const steps = containsDuplicate.cases[0].steps;

  it('resumes to the next breakpoint line, or the end', () => {
    expect(steps[nextBreakpointStep(steps, 0, new Set([13]))].line).toBe(13);
    expect(nextBreakpointStep(steps, 0, new Set())).toBe(steps.length - 1);
  });

  it('builds one row per reached iteration', () => {
    const rows = iterationRows(steps, steps.length - 1, containsDuplicate.iterationColumns);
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

describe('problems', () => {
  it('have no validation errors', () => {
    const errors = validateAll(problems).filter((r) => r.issue.level === 'error');
    expect(errors).toEqual([]);
  });

  it('catches common mistakes', () => {
    const broken: Problem = structuredClone(containsDuplicate);
    broken.cases[0].steps[0].line = 99;
    broken.cases[0].expected = false;
    broken.cases[0].steps[1].visual.arrays[0].pointers = [{ name: 'i', index: 9 }];
    const messages = validateProblem(broken).map((i) => i.message);
    expect(messages.some((m) => m.includes('outside the code'))).toBe(true);
    expect(messages.some((m) => m.includes('expected is false'))).toBe(true);
    expect(messages.some((m) => m.includes('pointer "i"'))).toBe(true);
  });
});
