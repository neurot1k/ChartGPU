/**
 * Cluster slots for bar series: which slot of each x-category's cluster a
 * series' bars take.
 *
 * Shared by bar packing (`createBarRenderer`) and bar hit-testing
 * (`findNearestPoint` / `findPointsAtX`) so drawn bars and hit targets agree.
 *
 * - Series sharing a non-empty `stack` id share one slot (stacked segments).
 * - Otherwise, series sharing a non-empty `overlap` id share one slot, each bar
 *   drawn whole from the baseline, over one another (see {@link BarSeriesConfig.overlap}).
 * - Every other series takes a slot of its own (side by side).
 *
 * `stack` wins when a series sets both. A stack id and an overlap id never share
 * a slot, even when the strings are equal.
 */

export const normalizeBarGroupId = (id: unknown): string => {
  if (typeof id !== 'string') return '';
  const trimmed = id.trim();
  return trimmed.length > 0 ? trimmed : '';
};

export type BarClusterSlots = Readonly<{
  clusterIndexBySeries: ReadonlyArray<number>;
  clusterCount: number;
  stackIdBySeries: ReadonlyArray<string>;
  /** Overlap group id per series; `''` when none, or when the series is stacked. */
  overlapIdBySeries: ReadonlyArray<string>;
}>;

export function computeBarClusterSlots(
  seriesConfigs: ReadonlyArray<{ readonly stack?: unknown; readonly overlap?: unknown }>
): BarClusterSlots {
  const slotByGroup = new Map<string, number>();
  const clusterIndexBySeries: number[] = new Array(seriesConfigs.length);
  const stackIdBySeries: string[] = new Array(seriesConfigs.length);
  const overlapIdBySeries: string[] = new Array(seriesConfigs.length);

  let clusterCount = 0;
  for (let i = 0; i < seriesConfigs.length; i++) {
    const stackId = normalizeBarGroupId(seriesConfigs[i].stack);
    const overlapId = stackId === '' ? normalizeBarGroupId(seriesConfigs[i].overlap) : '';
    stackIdBySeries[i] = stackId;
    overlapIdBySeries[i] = overlapId;

    const groupKey = stackId !== '' ? `stack\0${stackId}` : overlapId !== '' ? `overlap\0${overlapId}` : '';
    if (groupKey === '') {
      clusterIndexBySeries[i] = clusterCount++;
      continue;
    }
    const existing = slotByGroup.get(groupKey);
    if (existing !== undefined) {
      clusterIndexBySeries[i] = existing;
    } else {
      const idx = clusterCount++;
      slotByGroup.set(groupKey, idx);
      clusterIndexBySeries[i] = idx;
    }
  }

  return {
    clusterIndexBySeries,
    clusterCount: Math.max(1, clusterCount),
    stackIdBySeries,
    overlapIdBySeries,
  };
}
