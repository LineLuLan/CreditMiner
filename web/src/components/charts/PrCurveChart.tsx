"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CHART_AXIS_TICK, CHART_GRID_PROPS,
  CHART_SEMANTIC,
  CHART_TOOLTIP_PROPS,
} from "@/components/charts/chart-theme";
import { formatPct } from "@/lib/utils";
import type { EvaluationVariant } from "@/types/api.types";
import { modelColor, variantStroke } from "@/lib/chart-theme";
import { ModelLegend } from "@/components/report/ModelLegend";
import { modelLabel } from "@/components/report/model-labels";

export function PrCurveChart({
  variants,
  prevalence,
}: {
  variants: EvaluationVariant[];
  prevalence: number;
}) {
  return (
    <div>
    <div
      className="report-chart h-80 w-full"
      role="img"
      aria-label={`Precision-recall curves for canonical models with a ${formatPct(prevalence)} prevalence baseline`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart margin={{ top: 12, right: 18, bottom: 16, left: 8 }}>
          <CartesianGrid {...CHART_GRID_PROPS} />
          <XAxis
            type="number"
            dataKey="recall"
            domain={[0, 1]}
            tick={CHART_AXIS_TICK}
            tickFormatter={(value) => formatPct(value, 0)}
            label={{ value: "Recall", fill: "hsl(var(--muted-foreground))", position: "insideBottom", offset: -10 }}
          />
          <YAxis
            type="number"
            dataKey="precision"
            domain={[0, 1]}
            tick={CHART_AXIS_TICK}
            tickFormatter={(value) => formatPct(value, 0)}
          />
          <Tooltip {...CHART_TOOLTIP_PROPS} formatter={(value: number) => formatPct(value)} />
          <ReferenceLine
            y={prevalence}
            stroke={CHART_SEMANTIC.baseline}
            strokeDasharray="5 4"
            label={{
              value: `Prevalence ${formatPct(prevalence)}`,
              position: "insideTopLeft",
              fill: "hsl(var(--foreground))",
            }}
          />
          {variants.map((variant) => (
            <Line
              key={`${variant.algo}-${variant.variant}`}
              data={(variant.prCurve ?? []).filter(
                (point) => point.recall != null && point.precision != null,
              )}
              dataKey="precision"
              name={modelLabel(variant.algo, variant.variant)}
              stroke={modelColor(variant.algo)}
              fill={modelColor(variant.algo)}
              strokeDasharray={variantStroke(variant.variant)} strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
    <ModelLegend models={variants} />
    </div>
  );
}
