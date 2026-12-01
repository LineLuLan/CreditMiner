"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_AXIS_TICK, CHART_SEMANTIC } from "@/components/charts/chart-theme";
import { Activity, Info, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SoftChip } from "@/components/ui/soft-chip";
import { FactsProvider, FactValue } from "@/components/charts/FactValue";
import { useFacts } from "@/hooks/useFacts";
import { evidenceFactIds, insightFactId } from "@/lib/facts";
import { CHART_GRID_PROPS, valueLabelContent, portfolioBaselineLabel } from "@/lib/chart-theme";
import { formatCount, formatDecimal, formatPct1, sentenceCase } from "@/lib/format";
import { multiplierTone } from "@/lib/risk-direction";
import { cn } from "@/lib/utils";
import { INSIGHT_CATEGORY_LABELS } from "@/lib/constants";
import type { Insight, InsightVisual, InsightVisualBar } from "@/types/api.types";
import { insightCategoryLabel } from "./insight-label";

interface InsightVisualCardProps {
  insight: Insight;
  visual?: InsightVisual;
  detailsOpen?: boolean;
  onDetailsToggle?: (open: boolean) => void;
  className?: string;
}

export function InsightVisualCard({
  insight,
  visual,
  detailsOpen,
  onDetailsToggle,
  className,
}: InsightVisualCardProps) {
  const factId = visual?.headline.factId ?? insightFactId(insight);
  const sources = { insights: [insight], visuals: visual ? [visual] : [] };
  const { getFact } = useFacts(sources);
  const fact = getFact(factId);
  const evidenceIds = evidenceFactIds(insight.evidence);
  const headline = fact.value === null ? "n/a" : fact.unit === "points" ? `${formatDecimal(fact.value, 1)}-pt spread` : formatPct1(fact.value);
  const axisLabel = visual?.axis.includes("PAY_1")
    ? "Repayment status on the latest statement (September 2005)"
    : visual?.bars.some((bar) => /^Q\d+:\s*.*NT\$/.test(bar.label)) && !visual.axis.includes("NT$")
      ? `${visual.axis} (NT$)`
      : visual?.axis;
  const chartMax = visual
    ? Math.max(1, visual.baseline?.value ?? 0, ...visual.bars.map((bar) => bar.value)) * 1.24
    : 1;
  const CategoryIcon = insight.category === "driver" ? Activity : insight.category === "segment" ? Users : Info;
  const highlightedLabels = visual?.bars
    .filter((bar) => bar.highlight)
    .map((bar) => bar.label)
    .join(", ");
  // Intent: explain the combined headline using the current visual's cohorts.
  // Status: complete; next: none; blockers: none; confidence: covered by changed-value tests.
  const twoMonths = visual?.bars.find((bar) => bar.label === "2 months late");
  const threePlusMonths = visual?.bars.find((bar) => bar.label === "3+ months late");
  const combinedNote = factId === "default-rate-pay1-late2plus" && twoMonths && threePlusMonths
    ? `2+ months combines the 2 months (${formatPct1(twoMonths.value / 100)}) and 3+ months (${formatPct1(threePlusMonths.value / 100)}) bars`
    : null;

  return (
    <FactsProvider sources={sources}>
    <Card className={cn("insight-card flex min-w-0 self-start flex-col break-inside-avoid overflow-hidden", className)}>
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            insight.category === "driver" ? "bg-danger/10 text-danger" : insight.category === "segment" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
          )}>
            <CategoryIcon className="h-5 w-5" aria-hidden />
          </span>
          <span className="flex-1 text-[13px] font-medium text-muted-foreground">{INSIGHT_CATEGORY_LABELS[insight.category]}</span>
          <SoftChip tone="neutral">Priority {insight.priority}</SoftChip>
          {visual?.lift?.trim() && fact.multiplier !== null ? <SoftChip tone={multiplierTone(fact.multiplier)}><FactValue id={factId} format="multiplier" /></SoftChip> : null}
        </div>
        <CardTitle className="card-title leading-snug">{insight.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {visual || fact.value !== null ? (
          <>
            <div className="space-y-3">
              <p className="text-[13px] leading-5 text-muted-foreground">
                {sentenceCase(visual?.headline.label ?? fact.label)}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <p className="kpi-value">
                  <FactValue id={factId} format={fact.unit === "points" ? (value) => `${formatDecimal(value, 1)}-pt spread` : undefined} />
                </p>
              </div>
            </div>
            {visual && visual.bars.length > 0 ? (
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">{axisLabel}</p>
                <div
                  className="h-80 min-w-0"
                  role="img"
                  aria-label={[
                    axisLabel,
                    `${headline} ${visual?.headline.label ?? fact.label}`,
                    visual.baseline?.label,
                    highlightedLabels ? `Highlighted: ${highlightedLabels}` : null,
                  ]
                    .filter(Boolean)
                    .join(". ")}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={visual.bars}
                      layout="vertical"
                      margin={{ top: 32, right: 52, left: 0, bottom: 4 }}
                    >
                      <CartesianGrid {...CHART_GRID_PROPS} />
                      <XAxis type="number" domain={[0, chartMax]} hide />
                      <YAxis
                        type="category"
                        dataKey="label"
                        interval={0}
                        width={150}
                        tick={<InsightCategoryTick />}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "hsl(var(--muted) / 0.35)" }}
                        content={(props) => (
                          <InsightChartTooltip
                            active={props.active}
                            bar={props.payload?.[0]?.payload as InsightVisualBar | undefined}
                            unit={visual.unit}
                          />
                        )}
                      />
                      {visual.baseline ? (
                        <ReferenceLine
                          x={visual.baseline.value}
                          stroke={CHART_SEMANTIC.baseline}
                          strokeDasharray="5 4"
                          label={{ ...(visual.unit.startsWith("%")
                            ? portfolioBaselineLabel(visual.baseline.value / 100)
                            : { value: visual.baseline.label, position: "top" as const, fontSize: 11, fill: "hsl(var(--muted-foreground))" }), offset: 14 }}
                        />
                      ) : null}
                      <Bar fill={CHART_SEMANTIC.danger} dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={24} isAnimationActive={false}>
                        {visual.bars.map((bar) => {
                          const color = bar.highlight ? CHART_SEMANTIC.danger : CHART_SEMANTIC.neutral;
                          return (
                            <Cell
                              key={bar.label}
                              fill={color}
                            />
                          );
                        })}
                        <LabelList
                          dataKey="value"
                          content={valueLabelContent({ horizontal: true, formatter: (value) => formatBarValue(Number(value), visual.unit) })}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {combinedNote ? <p className="text-xs text-muted-foreground">{combinedNote}</p> : null}
        <p className="insight-action text-sm leading-6">
          <span className="font-semibold">Action:</span> {insight.recommendation}
        </p>

        <details
          open={detailsOpen}
          onToggle={(event) => onDetailsToggle?.(event.currentTarget.open)}
          className="insight-details group mt-auto"
        >
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-[10px] border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none">
            Details
          </summary>
          <div className="mt-3 space-y-3 rounded-lg bg-muted/35 p-4 text-sm leading-6">
            <div>
              <p className="font-semibold">Discovery</p>
              <p className="text-muted-foreground">{insight.discovery}</p>
            </div>
            <div>
              <p className="font-semibold">Evidence</p>
              <p className="text-muted-foreground">{insight.evidence.replace(/\s*facts:.*$/i, "")}</p>
              {evidenceIds.length ? <div className="mt-2 flex flex-wrap gap-2" aria-label="Evidence facts">
                {evidenceIds.map((id) => <span key={id} className="max-w-full break-words rounded-md border bg-background px-2 py-1 text-xs">
                  {getFact(id).label}: <FactValue id={id} />
                </span>)}
              </div> : null}
            </div>
          </div>
        </details>
      </CardContent>
    </Card>
    </FactsProvider>
  );
}

function InsightCategoryTick({ x = 0, y = 0, payload }: { x?: number; y?: number; payload?: { value: string } }) {
  const label = insightCategoryLabel(payload?.value ?? "");
  return (
    <text x={x} y={y} textAnchor="end" {...CHART_AXIS_TICK} fontSize={11}>
      <tspan x={x} dy="0.35em">{label}</tspan>
    </text>
  );
}

function InsightChartTooltip({
  active,
  bar,
  unit,
}: {
  active?: boolean;
  bar?: InsightVisualBar;
  unit: string;
}) {
  if (!active || !bar) return null;

  return (
    <div className="rounded-lg bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
      <p className="font-semibold">{bar.label}</p>
      <p className="mt-1">
        {formatBarValue(bar.value, unit)}, n={formatCount(bar.n)}
      </p>
    </div>
  );
}

function formatBarValue(value: number, unit: string): string {
  if (unit.trim().startsWith("%")) return formatPct1(value / 100);
  return `${formatCount(value)} ${unit}`;
}
