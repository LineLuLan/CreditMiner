"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CHART_AXIS_TICK, CHART_GRID_PROPS, HORIZONTAL_BAR_RADIUS,
  valueLabelContent,
  CHART_TOOLTIP_PROPS,
} from "@/components/charts/chart-theme";
import { modelColor, variantStroke } from "@/lib/chart-theme";
import { CardContent } from "@/components/ui/card";
import { formatPct } from "@/lib/utils";
import type { EvaluationVariant } from "@/types/api.types";
import type { ComparisonRow } from "./ClassificationSection";
import { ReportFigure } from "./ReportPrimitives";
import { modelLabel, variantLabel } from "./model-labels";

export function ModelComparisonChart({
  rows,
  best,
}: {
  rows: ComparisonRow[];
  best?: EvaluationVariant;
}) {
  const [chartWidth, setChartWidth] = useState(0);
  const narrow = chartWidth < 480;
  const data = rows.map((row) => ({
    label: modelLabel(row.model, row.variant),
    algo: row.model,
    variant: row.variant,
    f1: row.testF1,
    prAuc: row.testPrAuc,
    isBest: row.model === best?.algo && row.variant === best?.variant,
  }));
  return (
    <ReportFigure
      id="model-comparison-chart"
      caption="Held-out F1 and PR-AUC by model variant. The bold label marks the best variant."
    >
      <div className="break-inside-avoid">
        <CardContent className="p-3">
          <div
            className="report-chart w-full"
            style={{ height: narrow ? Math.max(380, data.length * 60 + 40) : 380 }}
            role="img"
            aria-label="Held-out F1 and PR-AUC by model variant"
          >
            <ResponsiveContainer width="100%" height="100%" onResize={(width) => setChartWidth(width)}>
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 8, right: narrow ? 16 : 64, bottom: 8, left: narrow ? 8 : 16 }}
                barSize={narrow ? 8 : undefined}
                barGap={3}
              >
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis
                  type="number"
                  domain={[0, 1]}
                  tick={CHART_AXIS_TICK}
                  tickFormatter={(value: number) => formatPct(value, 0)}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={narrow ? 0 : 148}
                  interval={0}
                  tick={({ x, y, payload }) => {
                    const isBest = data.find((row) => row.label === payload.value)?.isBest;
                    return <text x={narrow ? Number(x) + 4 : x} y={y} dy={narrow ? -18 : 3} textAnchor={narrow ? "start" : "end"} {...CHART_AXIS_TICK} fontSize={10} fontWeight={isBest ? 700 : 400}>{isBest ? "Best: " : ""}{payload.value}</text>;
                  }}
                />
                <Tooltip
                  {...CHART_TOOLTIP_PROPS}
                  formatter={(value: number, name: string) => [formatPct(value), name]}
                />
                {(["f1", "prAuc"] as const).map((key, index) => (
                  <Bar key={key} dataKey={key} name={key === "f1" ? "Test F1" : "Test PR-AUC"}
                    fill="hsl(var(--chart-1))" radius={HORIZONTAL_BAR_RADIUS} isAnimationActive={false}>
                    {data.map((row) => <Cell key={row.label} fill={index === 0 ? modelColor(row.algo) : "hsl(var(--card))"} stroke={modelColor(row.algo)} strokeWidth={2} strokeDasharray={index === 0 ? undefined : variantStroke(row.variant)} />)}
                    {data.length * 2 <= 12 ? <LabelList dataKey={key} content={valueLabelContent({ horizontal: true, formatter: (value) => formatPct(value, 1) })} /> : null}
                  </Bar>
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div aria-label="Model comparison key" className="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-3 text-xs">
            {[...new Set(data.map((row) => row.algo))].map((algo) => (
              <span key={algo} data-algorithm-key className="inline-flex items-center gap-2 whitespace-nowrap">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: modelColor(algo) }} aria-hidden />
                {modelLabel(algo)}
              </span>
            ))}
            {["baseline", "smote", "cost"].map((variant) => (
              <span key={variant} data-variant-key className="inline-flex items-center gap-2 whitespace-nowrap">
                <svg width="28" height="10" aria-hidden><line x1="0" y1="5" x2="28" y2="5" stroke="currentColor" strokeWidth="2" strokeDasharray={variantStroke(variant)} /></svg>
                {variantLabel(variant)}
              </span>
            ))}
            <span className="w-full text-center">Solid bar = Test F1, outline = Test PR-AUC</span>
          </div>
        </CardContent>
      </div>
    </ReportFigure>
  );
}
