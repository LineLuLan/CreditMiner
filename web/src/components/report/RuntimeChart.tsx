"use client";

import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  CHART_AXIS_TICK, CHART_GRID_PROPS,
  CHART_TOOLTIP_PROPS,
} from "@/components/charts/chart-theme";
import { modelPoint } from "@/lib/chart-theme";
import { ModelLegend } from "./ModelLegend";
import { CardContent } from "@/components/ui/card";
import { formatInt, formatPct } from "@/lib/utils";
import type { EvaluationVariant } from "@/types/api.types";
import { EmptyEvidence, ReportDetails, ReportFigure, ReportTable } from "./ReportPrimitives";
import { modelLabel } from "./model-labels";

export function RuntimeAnalysis({
  variants,
  best,
  figureId = "quality-runtime",
  tableId = "variant-runtime",
  compact = false,
  cvFolds,
}: {
  variants: EvaluationVariant[];
  best?: EvaluationVariant;
  figureId?: string;
  tableId?: string;
  compact?: boolean;
  cvFolds?: number;
}) {
  const points = variants
    .filter((variant) => (variant.buildTimeMs ?? variant.trainTimeMs ?? 0) > 0)
    .map((variant) => ({
      buildTimeMs: variant.buildTimeMs ?? variant.trainTimeMs ?? 0,
      testF1: variant.test?.f1Default ?? 0,
      predictMicrosPerRecord: variant.predictMicrosPerRecord ?? 0,
      label: modelLabel(variant.algo, variant.variant),
      algo: variant.algo,
      variant: variant.variant,
      bestLabel:
        variant.algo === best?.algo && variant.variant === best?.variant
          ? `Best: ${modelLabel(variant.algo, variant.variant)}`
          : "",
    }));
  // Intent: protect edge markers and use round ticks on the shared web/paper log axis.
  // Status: complete; next: retain data-driven bounds; blockers: none; confidence: range tests.
  const times = points.map((point) => point.buildTimeMs);
  const lowerPower = Math.floor(Math.log10(Math.min(...times) / 1.5));
  const upperPower = Math.ceil(Math.log10(Math.max(...times) * 1.5));
  const ticks = points.length
    ? Array.from({ length: upperPower - lowerPower + 1 }, (_, index) => 10 ** (lowerPower + index))
    : [];
  const bestLabel = points.find((point) => point.bestLabel)?.bestLabel;

  return (
    <div className="space-y-5">
      <ReportFigure
        id={figureId}
        caption="Held-out F1 against model build time. Point area represents prediction time per record."
      >
        {points.length ? (
          <div className="rounded-control bg-transparent">
            <CardContent className="p-3">
              <div
                className="report-chart h-[360px] w-full"
                role="img"
                aria-label="Held-out F1 versus build time for all model variants"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 28, right: 34, bottom: 20, left: 12 }}>
                    <CartesianGrid {...CHART_GRID_PROPS} />
                    <XAxis
                      type="number"
                      dataKey="buildTimeMs"
                      name="Build time"
                      scale="log"
                      domain={[ticks[0], ticks[ticks.length - 1]]}
                      ticks={ticks}
                      tick={CHART_AXIS_TICK}
                      tickFormatter={compactTime}
                      label={{ value: "Build time (log scale)", fill: "hsl(var(--muted-foreground))", position: "insideBottom", offset: -12 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="testF1"
                      name="Holdout F1"
                      domain={[0, 1]}
                      tick={CHART_AXIS_TICK}
                      tickFormatter={(value: number) => formatPct(value, 0)}
                    />
                    <ZAxis
                      type="number"
                      dataKey="predictMicrosPerRecord"
                      range={[70, 420]}
                      name="Prediction"
                      unit=" microseconds per record"
                    />
                    <Tooltip
                      {...CHART_TOOLTIP_PROPS}
                      cursor={{ strokeDasharray: "3 3" }}
                      formatter={(value: number, name: string) => [formatRuntimeValue(value, name), name]}
                      labelFormatter={(_, payload) => payload[0]?.payload.label ?? "Variant"}
                    />
                    <Scatter data={points} shape={modelPoint} isAnimationActive={false} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              {bestLabel ? <p className="text-xs font-semibold whitespace-nowrap">{bestLabel}</p> : null}
              <ModelLegend models={points} points />
            </CardContent>
          </div>
        ) : (
          <EmptyEvidence>Model runtime evidence is unavailable.</EmptyEvidence>
        )}
      </ReportFigure>
      {compact ? <ReportDetails label="Runtime table" className="report-detail-print"><RuntimeTable variants={variants} id={tableId} cvFolds={cvFolds} /></ReportDetails> : <RuntimeTable variants={variants} id={tableId} cvFolds={cvFolds} />}
    </div>
  );
}

export function RuntimeTable({ variants, id, cvFolds }: { variants: EvaluationVariant[]; id: string; cvFolds?: number }) {
  return (
    <ReportTable id={id} caption={`Build and prediction runtime for ${variants.length} variants.`}>
      <table className="w-full table-fixed text-xs">
        <thead>
          <tr className="border-b bg-muted/30">
            <th className="table-head w-[28%] p-3 text-left">Model</th>
            <th className="table-head p-3 text-right">Build</th>
            <th className="table-head p-3 text-right">{cvFolds == null ? "CV" : `${formatInt(cvFolds)}-fold CV`}</th>
            <th className="table-head p-3 text-right">Predict</th>
            <th className="table-head p-3 text-right">Rows</th>
            <th className="table-head p-3 text-right">us / row</th>
          </tr>
        </thead>
        <tbody>
          {variants.map((variant) => (
            <tr key={`${variant.algo}-${variant.variant}`} className="border-b last:border-0">
              <td className="break-words p-3 font-semibold">{modelLabel(variant.algo, variant.variant)}</td>
              <td className="p-3 text-right tabular-nums">
                {formatMaybeMs(variant.buildTimeMs ?? variant.trainTimeMs)}
              </td>
              <td className="p-3 text-right tabular-nums">{formatMaybeMs(variant.cvTimeMs)}</td>
              <td className="p-3 text-right tabular-nums">
                {formatMaybeMs(variant.testPredictTimeMs)}
              </td>
              <td className="p-3 text-right tabular-nums">
                {variant.testRows == null ? "n/a" : formatInt(variant.testRows)}
              </td>
              <td className="p-3 text-right tabular-nums">
                {variant.predictMicrosPerRecord == null
                  ? "n/a"
                  : variant.predictMicrosPerRecord.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="p-2 text-xs text-muted-foreground">CV = cross-validation; Predict = total holdout prediction time; us / row = microseconds per holdout row.</p>
    </ReportTable>
  );
}

function formatMaybeMs(value?: number | null): string {
  return value == null ? "n/a" : `${formatInt(value)} ms`;
}

function compactTime(value: number): string {
  return value >= 1000 ? `${Number((value / 1000).toFixed(1))} s` : `${Math.round(value)} ms`;
}

function formatRuntimeValue(value: number, name: string): string {
  if (name === "Holdout F1") return formatPct(value);
  if (name === "Build time") return compactTime(value);
  return value.toFixed(2);
}
