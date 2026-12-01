import { createElement, type ComponentType, type ComponentProps } from "react";
import { Area } from "recharts";

/**
 * Intent: keep algorithm identity stable across screen and paper charts.
 * Status: shared categorical owner; next: reuse for new model comparisons.
 * Blockers: none; confidence: aliases, variants and token contrast are tested.
 */
export const MODEL_COLORS = [1, 2, 3, 4, 5].map((index) => `hsl(var(--chart-${index}))`);

export function modelColor(algo?: string): string {
  const normalized = algo?.replaceAll(/[^a-z0-9]/gi, "").toUpperCase();
  const index = normalized === "J48" || normalized === "DECISIONTREE" ? 0
    : normalized === "RANDOMFOREST" ? 1 : normalized === "NAIVEBAYES" ? 2
    : normalized === "LOGISTIC" || normalized === "LOGISTICREGRESSION" ? 3 : 4;
  return MODEL_COLORS[index];
}

export function variantStroke(variant?: string): string {
  const normalized = variant?.toLowerCase();
  return normalized === "smote" ? "6 3" : normalized === "cost" || normalized === "cost-sensitive" ? "2 3" : "";
}

/** Prediction area stays numeric; a separated outline carries the variant dash. */
export function modelPoint({ cx = 0, cy = 0, size = 0, payload }: {
  cx?: number; cy?: number; size?: number;
  payload?: { algo?: string; variant?: string; bestLabel?: string };
}) {
  const radius = Math.sqrt(Math.max(0, size) / Math.PI);
  const color = modelColor(payload?.algo);
  return createElement("g", null,
    createElement("circle", { cx, cy, r: radius, fill: color }),
    createElement("circle", { cx, cy, r: radius + 2, fill: "none", stroke: color, strokeWidth: 1.5, strokeDasharray: variantStroke(payload?.variant) }),
    payload?.bestLabel ? createElement("circle", { cx, cy, r: radius + 5, fill: "none", stroke: "hsl(var(--foreground))", strokeWidth: 2 }) : null);
}

/** Shared semantic colours; risk is derived from rates, never cluster IDs. */
export const CHART_SEMANTIC = {
  danger: "hsl(var(--danger))",
  warning: "hsl(var(--warning))",
  success: "hsl(var(--success))",
  neutral: "hsl(var(--chart-neutral))",
  neutral2: "hsl(var(--chart-neutral-2))",
  baseline: "hsl(var(--chart-baseline))",
  primary: "hsl(var(--primary))",
} as const;

/** Compatibility palette for categorical callers without default-rate evidence. */
export const CLUSTER_COLORS = [
  CHART_SEMANTIC.primary,
  "hsl(var(--primary-300))",
  "hsl(var(--primary-200))",
  CHART_SEMANTIC.neutral,
] as const;

export const BAR_RADIUS: [number, number, number, number] = [6, 6, 0, 0];
export const HORIZONTAL_BAR_RADIUS: [number, number, number, number] = [0, 6, 6, 0];
export const CHART_GRID_PROPS = { stroke: "hsl(var(--border))", strokeWidth: 1, vertical: false } as const;

export function valueLabelProps(horizontal = false) {
  return { position: horizontal ? "right" as const : "top" as const, fill: "hsl(var(--muted-foreground))", fontSize: 12 };
}

type ValueLabelOptions = { horizontal?: boolean; formatter?: (value: number) => string };
type ValueLabelInput = { x?: string | number; y?: string | number; width?: string | number; height?: string | number; value?: unknown };

/**
 * Intent: opaque label backing keeps grid and baseline strokes out of value text.
 * Status: shared by screen and print; next: use for every new bar LabelList.
 * Blockers: none; confidence: element geometry and formatted content are tested.
 */
export function valueLabelContent({ horizontal = false, formatter = String }: ValueLabelOptions = {}) {
  return function ValueLabel({ x, y, width, height, value }: ValueLabelInput) {
    if (value == null || !Number.isFinite(Number(value))) return null;
    const bounds = [x, y, width, height].map(Number);
    if (!bounds.every(Number.isFinite)) return null;
    const [left, top, barWidth, barHeight] = bounds;
    const text = formatter(Number(value));
    // Tabular 12px numerals fit within this conservative advance, plus 2px padding.
    const textWidth = text.length * 7.5;
    const labelX = horizontal ? left + barWidth + 8 : left + barWidth / 2;
    const labelY = horizontal ? top + barHeight / 2 : top - 12;
    return createElement("g", { className: "chart-value-label", pointerEvents: "none" },
      createElement("rect", { x: labelX - (horizontal ? 0 : textWidth / 2) - 2,
        y: labelY - 8, width: textWidth + 4, height: 16, rx: 3, fill: "hsl(var(--card))" }),
      createElement("text", { x: labelX, y: labelY, textAnchor: horizontal ? "start" : "middle",
        dominantBaseline: "central", fill: "hsl(var(--muted-foreground))", fontSize: 12,
        style: { fontVariantNumeric: "tabular-nums" } }, text));
  };
}

/** Rate is an API fraction, regardless of the chart axis units. */
export function baselineLabelContent(text: string) {
  // Intent: keep baseline text legible over bars in both chart orientations.
  // Status: shared by every portfolio ReferenceLine; next: none; blockers: none; confidence: geometry is tested.
  return function BaselineLabel({ viewBox, position }: { viewBox?: unknown; position?: unknown }) {
    if (!viewBox || typeof viewBox !== "object") return null;
    const box = viewBox as { x?: number; y?: number; width?: number; height?: number };
    if (![box.x, box.y, box.width, box.height].every((value) => typeof value === "number" && Number.isFinite(value))) return null;
    const { x, y, width } = box as { x: number; y: number; width: number; height: number };
    const rightEdge = position === "insideTopRight";
    const textWidth = text.length * 7;
    const labelX = rightEdge ? x + width - 2 : x + width / 2;
    const labelY = y - 12;
    // Narrow plots retain the dashed line and caption without a backing box over bars.
    return createElement("g", { className: rightEdge ? "chart-baseline-label hidden sm:block" : "chart-baseline-label", pointerEvents: "none" },
      createElement("rect", { x: rightEdge ? labelX - textWidth - 2 : labelX - textWidth / 2 - 2,
        y: labelY - 8, width: textWidth + 4, height: 16, rx: 3, fill: "hsl(var(--card))" }),
      createElement("text", { className: "recharts-label", x: labelX, y: labelY, textAnchor: rightEdge ? "end" : "middle",
        dominantBaseline: "central", fill: "hsl(var(--muted-foreground))", fontSize: 11,
        style: { fontVariantNumeric: "tabular-nums" } }, text));
  };
}

export function portfolioBaselineLabel(rate: number, orientation: "vertical" | "horizontal" = "vertical") {
  const value = Number.isFinite(rate) ? `${(rate * 100).toFixed(1)}%` : "n/a";
  // Vertical references use the top margin; horizontal references label the right edge.
  const text = `Portfolio ${value}`;
  return { value: text, position: orientation === "horizontal" ? "insideTopRight" as const : "top" as const,
    fontSize: 11, fill: "hsl(var(--muted-foreground))", content: baselineLabelContent(text) };
}

/** Preserve semantic meaning when highlighting selected or maximum values. */
export function highlightTint(color: string): string {
  if (color === CHART_SEMANTIC.primary) return "hsl(var(--primary-300))";
  return color;
}

/** Decorative context only: no duplicate tooltip series or interactive dots. */
export function funnelArea({ dataKey }: { dataKey: string }) {
  // Recharts 2.12 widens static defaultProps strings; retain its checked public props.
  const AreaComponent = Area as ComponentType<ComponentProps<typeof Area>>;
  return createElement(AreaComponent, { dataKey, type: "linear", fill: "hsl(var(--primary-100))", fillOpacity: 1,
    stroke: "none", dot: false, activeDot: false, tooltipType: "none", legendType: "none", isAnimationActive: false });
}

/**
 * Intent: use observed risk relative to a supplied baseline.
 * Status: complete; next: keep new risk-aware callers on this helper.
 * Blockers: none; confidence: high, with missing and non-finite rates tested.
 */
export function clusterColor(
  defaultRate: number | null | undefined,
  baselineRate: number | null | undefined,
  lowest = false,
): string {
  if (
    defaultRate == null ||
    baselineRate == null ||
    !Number.isFinite(defaultRate) ||
    !Number.isFinite(baselineRate) ||
    baselineRate <= 0
  ) {
    return CHART_SEMANTIC.neutral;
  }
  return personaColor(defaultRate / baselineRate, lowest);
}

export function personaColor(multiplier: number | null | undefined, lowest = false): string {
  if (multiplier == null || !Number.isFinite(multiplier)) return CHART_SEMANTIC.neutral;
  if (multiplier >= 1.75) return CHART_SEMANTIC.danger;
  if (multiplier >= 1.15) return CHART_SEMANTIC.warning;
  return lowest ? CHART_SEMANTIC.neutral2 : CHART_SEMANTIC.neutral;
}

/** Identity is stable across surfaces; risk badges still use personaColor. */
export function personaIdentityColor(name: string | null | undefined, multiplier?: number | null): string {
  const normalized = name?.toLowerCase();
  if (normalized?.includes("persistent delayer")) return CHART_SEMANTIC.danger;
  if (normalized?.includes("occasional delayer")) return CHART_SEMANTIC.warning;
  if (normalized?.includes("transactor")) return CHART_SEMANTIC.primary;
  if (normalized?.includes("revolver")) return CHART_SEMANTIC.neutral;
  return personaColor(multiplier);
}
