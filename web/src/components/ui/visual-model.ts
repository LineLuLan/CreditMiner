/**
 * Intent: share bounded geometry without changing the displayed evidence.
 * Status: complete; next: none; blockers: none; confidence: boundary tests.
 */
export function segmentWidths(shares: readonly number[]): number[] {
  const valid = shares.map((share) => Number.isFinite(share) ? Math.max(0, share) : 0);
  const total = Math.max(1, valid.reduce((sum, share) => sum + share, 0));
  return valid.map((share) => share / total * 100);
}

export function gaugeGeometry(value: number | null, max = 100, ticks?: readonly number[], target?: number | null) {
  const validMax = Number.isFinite(max) && max > 0;
  const ratio = (reading: number | null | undefined) => validMax && reading != null && Number.isFinite(reading)
    ? Math.min(1, Math.max(0, reading / max)) : null;
  const point = (fraction: number, radius: number) => ({
    x: 120 - radius * Math.cos(Math.PI * fraction),
    y: 120 - radius * Math.sin(Math.PI * fraction),
  });
  const targetRatio = ratio(target);
  return {
    ratio: ratio(value),
    targetRatio,
    targetStart: targetRatio == null ? null : point(targetRatio, 66),
    targetEnd: targetRatio == null ? null : point(targetRatio, 94),
    ticks: validMax ? (ticks ?? [0, max / 4, max / 2, max * 3 / 4, max])
      .filter((tick) => Number.isFinite(tick) && tick >= 0 && tick <= max)
      .map((tick) => ({ value: tick, ...point(tick / max, 100) })) : [],
  };
}
