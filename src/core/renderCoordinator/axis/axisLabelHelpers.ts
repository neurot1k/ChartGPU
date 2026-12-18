/**
 * Axis label layout helpers used by renderAxisLabels.
 * @module axisLabelHelpers
 */

import type { TextOverlayAnchor } from '../../../components/createTextOverlay';

const LABEL_PADDING_CSS_PX = 4;

/**
 * CSS px slack from the plot left/right rails within which an X tick is treated
 * as an edge tick for text anchoring. Outside this band, labels are centered on
 * the tick (required for nice majors that sit inset from the domain ends).
 * Kept module-private (module honesty: not a public export).
 */
const X_TICK_EDGE_ANCHOR_SLACK_CSS_PX = 12;

export function getYAxisLabelX(plotLeftCss: number, tickLengthCssPx: number): number {
  return plotLeftCss - tickLengthCssPx - LABEL_PADDING_CSS_PX;
}

export function getRightYAxisLabelX(plotRightCss: number, tickLengthCssPx: number): number {
  return plotRightCss + tickLengthCssPx + LABEL_PADDING_CSS_PX;
}

export function getYAxisTitleX(yLabelX: number, maxTickLabelWidth: number, titleFontSize: number): number {
  const yTickLabelLeft = yLabelX - maxTickLabelWidth;
  return yTickLabelLeft - LABEL_PADDING_CSS_PX - titleFontSize * 0.5;
}

export function getRightYAxisTitleX(yLabelX: number, maxTickLabelWidth: number, titleFontSize: number): number {
  const yTickLabelRight = yLabelX + maxTickLabelWidth;
  return yTickLabelRight + LABEL_PADDING_CSS_PX + titleFontSize * 0.5;
}

/**
 * Horizontal text anchor for an X tick label so the glyph sits under the mark.
 *
 * Index-based start/end (first/last tick) misaligns labels when majors are a
 * nice ladder *inset* from the domain ends (streaming value X). Only hug the
 * plot rail when the tick is actually near that edge; otherwise center.
 *
 * @param xCss - Tick position in canvas CSS px
 * @param plotLeftCss - Plot left edge in canvas CSS px
 * @param plotRightCss - Plot right edge in canvas CSS px
 * @param edgeSlackCssPx - Proximity band for rail hugging (default {@link X_TICK_EDGE_ANCHOR_SLACK_CSS_PX})
 */
export function resolveXTickLabelAnchor(
  xCss: number,
  plotLeftCss: number,
  plotRightCss: number,
  edgeSlackCssPx: number = X_TICK_EDGE_ANCHOR_SLACK_CSS_PX
): TextOverlayAnchor {
  if (!Number.isFinite(xCss) || !Number.isFinite(plotLeftCss) || !Number.isFinite(plotRightCss)) {
    return 'middle';
  }
  const left = Math.min(plotLeftCss, plotRightCss);
  const right = Math.max(plotLeftCss, plotRightCss);
  const slack = Number.isFinite(edgeSlackCssPx) ? Math.max(0, edgeSlackCssPx) : X_TICK_EDGE_ANCHOR_SLACK_CSS_PX;
  if (xCss <= left + slack) return 'start';
  if (xCss >= right - slack) return 'end';
  return 'middle';
}

/** Least CSS px between neighbouring X tick labels. */
const X_TICK_LABEL_GAP_CSS_PX = 6;

/**
 * Where to put X tick labels so they move smoothly as the axis pans or zooms.
 *
 * Each label is centred on its tick, and may hang past the plot into the
 * grid margin, but is kept inside the canvas: one near a canvas edge stops
 * there while its tick moves on, rather than switching anchor (a jump of half
 * its width, as {@link resolveXTickLabelAnchor} gives). A label pushed in like
 * that is left out if it would overlap a label that is drawn.
 *
 * @param labels - Each label's tick position and text width, in canvas CSS px, in tick order
 * @param canvasCssWidth - Canvas width in CSS px
 * @param gapCssPx - Least space between neighbouring labels
 * @returns Each label's left edge in canvas CSS px, or null where it is left out
 */
export function placeXTickLabels(
  labels: readonly { readonly x: number; readonly width: number }[],
  canvasCssWidth: number,
  gapCssPx: number = X_TICK_LABEL_GAP_CSS_PX
): (number | null)[] {
  const centred = labels.map(({ x, width }) => x - width * 0.5);
  const lefts = labels.map(({ width }, i) => Math.min(Math.max(centred[i]!, 0), Math.max(0, canvasCssWidth - width)));
  const pushed = lefts.map((left, i) => left !== centred[i]);
  const drawn = pushed.map((p) => !p);
  const overlaps = (i: number, j: number): boolean =>
    lefts[i]! < lefts[j]! + labels[j]!.width + gapCssPx && lefts[j]! < lefts[i]! + labels[i]!.width + gapCssPx;

  for (let i = 0; i < labels.length; i++) {
    if (!pushed[i]) continue;
    drawn[i] = !drawn.some((isDrawn, j) => isDrawn && j !== i && overlaps(i, j));
  }
  return lefts.map((left, i) => (drawn[i] ? left : null));
}
