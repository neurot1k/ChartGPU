import { describe, it, expect } from 'vitest';
import { computeBarClusterSlots } from '../barClusters';

describe('computeBarClusterSlots', () => {
  it('gives each plain series a slot of its own', () => {
    const slots = computeBarClusterSlots([{}, {}, {}]);
    expect(slots.clusterIndexBySeries).toEqual([0, 1, 2]);
    expect(slots.clusterCount).toBe(3);
  });

  it('puts series of one overlap id in one slot, beside others', () => {
    const slots = computeBarClusterSlots([{ overlap: 'a' }, { overlap: 'a' }, { overlap: 'b' }, { overlap: 'b' }, {}]);
    expect(slots.clusterIndexBySeries).toEqual([0, 0, 1, 1, 2]);
    expect(slots.clusterCount).toBe(3);
    expect(slots.overlapIdBySeries).toEqual(['a', 'a', 'b', 'b', '']);
  });

  it('keeps stack and overlap groups apart even with equal ids', () => {
    const slots = computeBarClusterSlots([{ stack: 'g' }, { overlap: 'g' }, { stack: 'g' }]);
    expect(slots.clusterIndexBySeries).toEqual([0, 1, 0]);
  });

  it('lets stack win when a series sets both', () => {
    const slots = computeBarClusterSlots([{ stack: 's', overlap: 'o' }, { overlap: 'o' }]);
    expect(slots.stackIdBySeries).toEqual(['s', '']);
    expect(slots.overlapIdBySeries).toEqual(['', 'o']);
    expect(slots.clusterIndexBySeries).toEqual([0, 1]);
  });

  it('treats blank ids as none', () => {
    expect(computeBarClusterSlots([{ overlap: '  ' }, { overlap: '' }]).clusterIndexBySeries).toEqual([0, 1]);
  });
});
