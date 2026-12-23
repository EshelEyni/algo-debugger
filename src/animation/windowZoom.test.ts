import { describe, expect, it } from 'vitest';
import { browserZoom, stepZoom } from './windowZoom';

describe('stepZoom', () => {
  it('moves one browser zoom step up or down', () => {
    expect(stepZoom(1, 1)).toBe(1.1);
    expect(stepZoom(1, -1)).toBe(0.9);
  });

  it('stops at the smallest and the largest zoom', () => {
    expect(stepZoom(0.25, -1)).toBe(0.25);
    expect(stepZoom(5, 1)).toBe(5);
  });

  it('goes to the nearest step from a zoom between two steps', () => {
    expect(stepZoom(1.2, 1)).toBe(1.25);
    expect(stepZoom(1.2, -1)).toBe(1.1);
  });
});

describe('browserZoom', () => {
  /** A 1100px wide window with a 16px border, at this zoom and screen scale. */
  const at = (zoom: number, scale: number) =>
    browserZoom({ outerWidth: 1116, innerWidth: Math.round(1100 / zoom), devicePixelRatio: zoom * scale });

  it('finds the zoom on screens with different scales', () => {
    for (const scale of [1, 1.25, 1.5, 2]) {
      for (const zoom of [0.5, 0.8, 1, 1.1, 1.25, 1.5, 2]) expect(at(zoom, scale)).toBeCloseTo(zoom, 5);
    }
  });

  it('gives null while the window has no size', () => {
    expect(browserZoom({ outerWidth: 0, innerWidth: 0, devicePixelRatio: 1 })).toBeNull();
  });
});
