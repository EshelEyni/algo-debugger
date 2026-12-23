import { describe, expect, it } from 'vitest';
import { fitCells } from './cellWidth';

describe('fitCells', () => {
  it('keeps short text in square boxes', () => {
    expect(fitCells(['1', 'false', '[1, 1]'], 68, false)).toEqual([{ width: 68 }, { width: 68 }, { width: 68 }]);
  });

  it('makes the box as wide as its text', () => {
    const [a, b] = fitCells(['[-1, -1, 2]', '[-1, 0, 1]'], 68, false);
    expect(a.width).toBeGreaterThan(11 * 20 * 0.6);
    expect(b.width).toBeLessThan(a.width);
  });

  it('uses a smaller font when the whole array is long, and limits very long text', () => {
    expect(fitCells(Array(8).fill('"WordDictionary"'), 68, false)[0].fontSize).toBe(15);
    expect(fitCells(['x'.repeat(500)], 68, false)[0].width).toBeLessThan(600);
  });
});
