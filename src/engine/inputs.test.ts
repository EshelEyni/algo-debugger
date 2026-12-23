import { describe, expect, it } from 'vitest';
import { problems } from '../problems';
import { canType, inputText, parseInput } from './inputs';
import { formatValue, sameValue } from './format';
import { runCase, paramsOf } from './runner';

describe('parseInput', () => {
  const nums = [[1, 7, 2]];
  it('reads lists, also without brackets, with a name, or with a comma at the end', () => {
    for (const text of ['[7, 12]', '7, 12', 'heights = [7, 12]', '[7, 12, ]']) expect(parseInput(text, 'heights', nums)).toEqual([7, 12]);
    expect(parseInput('[]', 'heights', nums)).toEqual([]);
    expect(parseInput('-5', 'heights', nums)).toEqual([-5]);
  });

  it('reads text with or without quotes', () => {
    for (const text of ['"a, b"', "'a, b'", 'a, b']) expect(parseInput(text, 's', ['x'])).toBe('a, b');
    expect(parseInput('', 's', ['x'])).toBe('');
    expect(parseInput("['it', \"it's\"]", 'words', [['a']])).toEqual(['it', "it's"]);
  });

  it('refuses inputs that are too big', () => {
    expect(() => parseInput(JSON.stringify(Array(500).fill(1)), 'heights', nums)).toThrow(/too many/);
    expect(() => parseInput('x'.repeat(400), 's', ['x'])).toThrow(/too long/);
    expect(() => parseInput('1000000000', 'n', [3])).toThrow(/too big/);
    expect(parseInput('2147483647', 'x', [-2147483648])).toBe(2147483647);
  });

  it('refuses the wrong type', () => {
    expect(() => parseInput('["a"]', 'heights', nums)).toThrow(/a number/);
    expect(() => parseInput('[7, 12', 'heights', nums)).toThrow(/could not be read/);
    expect(() => parseInput('[1]', 'k', [3])).toThrow(/a number/);
    expect(() => parseInput('', 'k', [3])).toThrow(/empty/);
    expect(() => parseInput('[null, 1]', 'root', [parseInput('[1, null, 2]', 'root', [{ val: 1, left: null, right: null }])])).toThrow(/root/);
  });
});

describe('your own examples', () => {
  it('a run that takes too long stops', () => {
    const s = problems.find((p) => p.id === 'subsets')!.solutions[0];
    const start = performance.now();
    expect(runCase(s, 'Mine', [Array.from({ length: 30 }, (_, i) => i)], 300).error).toMatch(/^Stopped after/);
    expect(performance.now() - start).toBeLessThan(3000);
  });

  it('every built-in input can be typed again and runs the same way', () => {
    let typed = 0;
    for (const p of problems) {
      for (const s of p.solutions) {
        const examples = paramsOf(s).map((_, i) => s.cases.map((c) => c.args![i]));
        if (!examples.every(canType)) continue;
        const c = s.cases[0];
        const args = c.args!.map((a, i) => parseInput(inputText(a, examples[i]), paramsOf(s)[i], examples[i]));
        args.forEach((a, i) => expect(sameValue(a, c.args![i]), `${p.id}: ${formatValue(a)}`).toBe(true));
        const run = runCase(s, 'Mine', args);
        expect(run.error, p.id).toBeUndefined();
        expect(sameValue(run.expected, c.expected), p.id).toBe(true);
        expect(run.steps.length, p.id).toBe(c.steps.length);
        typed++;
      }
    }
    expect(typed).toBeGreaterThanOrEqual(290);
  });
});
