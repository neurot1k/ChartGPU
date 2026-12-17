import { describe, it, expect } from 'vitest';
import {
  getYAxisLabelX,
  getRightYAxisLabelX,
  getYAxisTitleX,
  getRightYAxisTitleX,
  placeXTickLabels,
  resolveXTickLabelAnchor,
} from '../axisLabelHelpers';

describe('axisLabelHelpers (production exports)', () => {
  it('computes left/right label X', () => {
    expect(getYAxisLabelX(70, 6)).toBeLessThan(70);
    expect(getRightYAxisLabelX(400, 6)).toBeGreaterThan(400);
  });
  it('computes title X from label position', () => {
    const yLabelX = getYAxisLabelX(70, 6);
    expect(getYAxisTitleX(yLabelX, 40, 12)).toBeLessThan(yLabelX);
    const r = getRightYAxisLabelX(400, 6);
    expect(getRightYAxisTitleX(r, 40, 12)).toBeGreaterThan(r);
  });

  describe('resolveXTickLabelAnchor', () => {
    const left = 60;
    const right = 740;
    /** Explicit slack so tests do not depend on a dead modular export. */
    const edgeSlack = 12;

    it('centers inset ticks (nice majors not on domain rails)', () => {
      // Streaming value X: majors well inside [plotLeft, plotRight]
      expect(resolveXTickLabelAnchor(200, left, right)).toBe('middle');
      expect(resolveXTickLabelAnchor(400, left, right)).toBe('middle');
      expect(resolveXTickLabelAnchor(600, left, right)).toBe('middle');
    });

    it('hugs plot rails only when tick is near the edge', () => {
      expect(resolveXTickLabelAnchor(left, left, right, edgeSlack)).toBe('start');
      expect(resolveXTickLabelAnchor(left + edgeSlack, left, right, edgeSlack)).toBe('start');
      expect(resolveXTickLabelAnchor(left + edgeSlack + 1, left, right, edgeSlack)).toBe('middle');
      expect(resolveXTickLabelAnchor(right, left, right, edgeSlack)).toBe('end');
      expect(resolveXTickLabelAnchor(right - edgeSlack, left, right, edgeSlack)).toBe('end');
      expect(resolveXTickLabelAnchor(right - edgeSlack - 1, left, right, edgeSlack)).toBe('middle');
    });

    it('returns middle for non-finite inputs', () => {
      expect(resolveXTickLabelAnchor(NaN, left, right)).toBe('middle');
      expect(resolveXTickLabelAnchor(100, NaN, right)).toBe('middle');
    });
  });

  describe('placeXTickLabels', () => {
    it('centres labels on their ticks', () => {
      expect(placeXTickLabels([{ x: 200, width: 40 }, { x: 400, width: 60 }], 800, 6)).toEqual([180, 370]);
    });

    it('lets a label hang past the plot but keeps it inside the canvas', () => {
      expect(placeXTickLabels([{ x: 10, width: 40 }, { x: 400, width: 40 }, { x: 795, width: 40 }], 800, 6)).toEqual([
        0, 380, 760,
      ]);
    });

    it('moves a label pushed in at an edge no further than the canvas edge as its tick moves', () => {
      const lefts = [30, 20, 10, 0].map((x) => placeXTickLabels([{ x, width: 40 }], 800, 6)[0]);
      expect(lefts).toEqual([10, 0, 0, 0]);
    });

    it('leaves out a pushed-in label that would overlap its neighbour, never a centred one', () => {
      expect(placeXTickLabels([{ x: 5, width: 40 }, { x: 50, width: 40 }], 800, 6)).toEqual([null, 30]);
      expect(placeXTickLabels([{ x: 700, width: 40 }, { x: 795, width: 40 }], 800, 6)).toEqual([680, 760]);
      expect(placeXTickLabels([{ x: 750, width: 40 }, { x: 795, width: 40 }], 800, 6)).toEqual([730, null]);
    });
  });
});
