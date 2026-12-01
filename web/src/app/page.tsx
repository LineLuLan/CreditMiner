"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Brain, CalendarClock, CalendarDays, CreditCard, Gauge, Percent, ShieldAlert, Sparkles, Users, TrendingUp } from "lucide-react";
import {
  Bar,
  ComposedChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FactsProvider, FactValue } from "@/components/charts/FactValue";
import { OVERVIEW_SIGNAL_IDS, OVERVIEW_SIGNAL_LABELS } from "@/lib/facts";
import { KpiCard } from "@/components/ui/kpi-card";
import { MetricMini } from "@/components/ui/metric-mini";
import { PageHeader } from "@/components/ui/page-header";
import { SegmentedBar, LegendGrid } from "@/components/ui/segmented-bar";
import { CHART_AXIS_TICK, CHART_SEMANTIC, CHART_TOOLTIP_PROPS, CHART_GRID_PROPS, valueLabelContent, portfolioBaselineLabel } from "@/components/charts/chart-theme";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useEdaDefaultBy } from "@/hooks/useEda";
import { useInsights, useInsightVisuals } from "@/hooks/useInsights";
import { useOverview } from "@/hooks/useOverview";
import { useFacts } from "@/hooks/useFacts";
import { friendlyRuleValue } from "@/lib/rules-format";
import { CATEGORY_LABELS, EDA_FIELD_LABELS } from "@/lib/constants";
import { formatDecimal, formatInt, formatPct, formatMultiplier } from "@/lib/format";
import { multiplierTone } from "@/lib/risk-direction";

const DIMENSIONS = ["PAY_1", "RISK_TIER", "AGE"] as const;
type Dimension = (typeof DIMENSIONS)[number];

export default function OverviewPage() {
  const [dimension, setDimension] = useState<Dimension>("PAY_1");
  const { data, isLoading, error } = useOverview();
  const { data: insights } = useInsights();
  const { data: insightVisuals } = useInsightVisuals();
  const { getFact } = useFacts({ overview: data, insights, visuals: insightVisuals });
  const { data: defaultBy, isLoading: isDefaultByLoading, error: defaultByError } = useEdaDefaultBy(dimension);

  const isPreparingData = isLoading || data?.totalCustomers === 0;
  const nonDefaultCount = data ? data.totalCustomers - data.defaultCount : 0;
  const prioritySignals = OVERVIEW_SIGNAL_IDS.map((id) => ({ id, fact: getFact(id) }));
  const clientShare = getFact("share-of-clients-delayers").value;
  const defaultShare = getFact("share-of-defaults-delayers").value;
  const concentration = clientShare != null && clientShare > 0 && defaultShare != null
    ? defaultShare / clientShare : null;
  const chartData = (defaultBy ?? []).filter((group) => group.count > 0).map((group) => ({
    ...group, group: friendlyRuleValue(group.group, dimension),
  }));
  const leader = !isDefaultByLoading && !defaultByError ? dimensionLeader(chartData, data?.defaultRate) : null;
  const lateFact = getFact("late2-sep-default-rate");
  const split = data && data.totalCustomers > 0 ? [
    { label: CATEGORY_LABELS.Default.No, share: nonDefaultCount / data.totalCustomers, color: CHART_SEMANTIC.neutral },
    { label: CATEGORY_LABELS.Default.Yes, share: data.defaultCount / data.totalCustomers, color: CHART_SEMANTIC.danger },
  ] : [];
  const riskTiers = data && data.totalCustomers > 0 ? [
    { label: "High", share: data.riskTierBreakdown.High / data.totalCustomers, color: CHART_SEMANTIC.danger },
    { label: "Medium", share: data.riskTierBreakdown.Medium / data.totalCustomers, color: CHART_SEMANTIC.warning },
    { label: "Low", share: data.riskTierBreakdown.Low / data.totalCustomers, color: CHART_SEMANTIC.neutral },
  ] : [];

  return (
    <FactsProvider sources={{ overview: data, insights, visuals: insightVisuals }}>
    <div className="flex flex-col">
      <Header />
      <div className="min-w-0 flex-1 space-y-5 p-4 pt-3 sm:p-5 sm:pt-4 xl:space-y-4 xl:p-4 xl:pt-3">
        <PageHeader title="Overview" subtitle={<>
          Which clients are most likely to default next month? Use repayment behaviour, personas, and rules to find high-risk clients.{" "}
          <FactValue id="risk-tier-high-count" /> high-risk clients: late 2+ months or utilization 100%+.
        </>} className="[&>[data-page-subtitle]]:line-clamp-2 min-[1920px]:[&>[data-page-subtitle]]:line-clamp-1" controls={<>
          <span className="inline-flex items-center gap-2 rounded-control border bg-card px-3 py-2 text-xs"><CalendarDays className="h-4 w-4" aria-hidden />April-September 2005</span>
          <span className="inline-flex items-center gap-2 rounded-control border bg-card px-3 py-2 text-xs"><Users className="h-4 w-4" aria-hidden /><FactValue id="total-clients" /> clients</span>
          <Button variant="outline" asChild><Link href="/mining-report"><Brain className="mr-2 h-4 w-4" aria-hidden />Mining report</Link></Button>
          <Button variant="outline" asChild><Link href="/predict"><Sparkles className="mr-2 h-4 w-4" aria-hidden />Run prediction</Link></Button>
        </>} />
        {isPreparingData ? (
          <Card className="border border-dashed border-primary/30">
            <CardContent className="flex flex-col items-center justify-center gap-3 p-5 text-center">
              <Skeleton className="h-10 w-10 rounded-full" />
              <p className="text-lg font-semibold">Loading data...</p>
              <p className="max-w-md text-sm text-muted-foreground">
                The dataset is being prepared. This page refreshes automatically.
              </p>
            </CardContent>
          </Card>
        ) : data ? (
          <>
            {/* Intent: compact only the desktop summary; retain the full label and smaller-screen anatomy.
                Status: complete; next: retain viewport gates; blockers: none; confidence: browser geometry. */}
            <section aria-label="Portfolio summary" className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3 xl:grid-cols-4 md:[&>div]:self-stretch xl:items-stretch max-xl:[&>[data-kpi-card]]:gap-2 max-xl:[&>[data-kpi-card]:not(.kpi-hero)]:p-5 max-xl:[&>.kpi-hero]:p-6 max-xl:[&_[data-kpi-icon]]:h-10 max-xl:[&_[data-kpi-icon]]:w-10 max-xl:[&_[data-kpi-body]]:space-y-2 max-xl:[&_[data-kpi-label]]:text-[13px] sm:max-xl:[&_.kpi-value]:text-[32px]">
              <KpiCard variant="hero" className="md:col-span-3 xl:col-span-1" density="compact" icon={<TrendingUp aria-hidden />} label={<span className="xl:line-clamp-1" title="Default rate when 2+ months late on the latest statement">Default rate when 2+ months late on the latest statement</span>}
                value={<FactValue id="late2-sep-default-rate" />}
                delta={lateFact.multiplier == null ? undefined : { text: formatMultiplier(lateFact.multiplier), tone: multiplierTone(lateFact.multiplier) }} />
              <KpiCard density="compact" icon={<Percent aria-hidden />} label="Default rate" value={<FactValue id="default-rate" animate />} footnote={<><FactValue id="default-count" /> defaults</>} />
              <KpiCard density="compact" icon={<CreditCard aria-hidden />} label="Average payment ratio" value={<FactValue id="avg-pay-ratio" animate />} footnote="Payments divided by bills" />
              <KpiCard density="compact" icon={<Gauge aria-hidden />} label="Average utilization" value={<FactValue id="avg-utilization" animate />} footnote="Bill divided by credit limit" />
            </section>

            {prioritySignals.length > 0 ? (
              <section aria-labelledby="top-signals-title" className="space-y-2">
                <h2 id="top-signals-title" className="table-head text-[13px]">Priority default signals</h2>
                <div className="grid items-start gap-4 lg:grid-cols-3">
                  {prioritySignals.map(({ id, fact }) => (
                    <KpiCard key={id} density="compact" icon={id === "late3plus-6m-default-rate" ? <CalendarClock aria-hidden /> : id === "share-of-defaults-delayers" ? <Users aria-hidden /> : <ShieldAlert aria-hidden />} label={OVERVIEW_SIGNAL_LABELS[id]} value={<FactValue id={id} />}
                      delta={id === "share-of-defaults-delayers" ? concentration == null ? undefined : { text: `${formatDecimal(concentration, 1)}x their client share`, tone: multiplierTone(concentration) }
                        : fact.multiplier == null ? undefined : { text: formatMultiplier(fact.multiplier), tone: multiplierTone(fact.multiplier) }}
                      footnote={<Link href="/insights" className="inline-flex items-center gap-2 rounded-control font-medium hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">See insight<ArrowRight className="h-4 w-4" aria-hidden /></Link>} />
                  ))}
                </div>
              </section>
            ) : null}

            <div data-overview-analysis className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] xl:items-stretch">
              <Card className="min-w-0">
                <CardHeader><CardTitle className="text-base">Portfolio mix</CardTitle></CardHeader>
                <CardContent className="grid min-w-0 gap-4 xl:grid-cols-2">
                <section aria-label="Default split" className="min-w-0 space-y-3">
                  <h4 className="text-sm font-medium">Default split</h4>
                  <CardDescription>Class balance used by the classifiers.</CardDescription>
                  <SegmentedBar segments={split} /><LegendGrid segments={split} columns={1} className="gap-2 [&>div]:grid-cols-[auto_minmax(0,1fr)] [&_dd]:col-start-2" />
                  <p className="text-sm text-muted-foreground"><FactValue id="default-count" /> defaults among <FactValue id="total-clients" /> clients.</p>
                </section>
                <section aria-label="Risk tiers" className="min-w-0 space-y-3">
                  <h4 className="text-sm font-medium">Risk tiers</h4>
                  <SegmentedBar segments={riskTiers} />
                  <LegendGrid segments={riskTiers} columns={1} className="gap-2 [&>div]:grid-cols-[auto_minmax(0,1fr)] [&_dd]:col-start-2" />
                  <p className="text-xs leading-4 text-muted-foreground">Engineered tier: late 2+ months or utilization 100%+ = High</p>
                </section>
                </CardContent>
              </Card>

              <Card className="min-w-0">
                <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1.5"><CardTitle className="text-base">Default rate by dimension</CardTitle><CardDescription>Compare each group with the portfolio rate.</CardDescription></div>
                  <Select value={dimension} onValueChange={(value) => setDimension(value as Dimension)}>
                    <SelectTrigger aria-label="Choose default comparison dimension" className="w-full min-w-[240px] shrink-0 sm:w-[240px]"><SelectValue /></SelectTrigger>
                    <SelectContent>{DIMENSIONS.map((option) => <SelectItem key={option} value={option}>{EDA_FIELD_LABELS[option] ?? option}</SelectItem>)}</SelectContent>
                  </Select>
                </CardHeader>
                <CardContent className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_12rem]">
                  <div className="min-w-0">
                  {isDefaultByLoading ? <Skeleton className="h-[270px] xl:h-[240px] w-full" /> : defaultByError ? (
                    <div className="flex h-[270px] xl:h-[240px] items-center justify-center rounded-lg border border-dashed p-4 text-center text-sm text-danger">{(defaultByError as { message?: string }).message ?? "Failed to load default comparison"}</div>
                  ) : chartData.length > 0 ? (
                    <>
                      <div className="min-w-0 h-[270px] xl:h-[240px]" role="img" aria-label={`Default rate by ${EDA_FIELD_LABELS[dimension] ?? dimension}, compared with the overall rate of ${formatPct(data.defaultRate)}.`}>
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={chartData} layout="vertical" margin={{ top: 28, right: 48, left: 0, bottom: 4 }}>
                            <CartesianGrid {...CHART_GRID_PROPS} />
                            <XAxis type="number" domain={[0, 1]} tick={CHART_AXIS_TICK} tickFormatter={(value: number) => formatPct(value, 0)} />
                            <YAxis type="category" dataKey="group" interval={0} width={104} tick={{ ...CHART_AXIS_TICK, fontSize: 11 }} />
                            <Tooltip {...CHART_TOOLTIP_PROPS} formatter={(value: number) => [formatPct(value), "Default rate"]} labelFormatter={formatGroupTooltipLabel} />
                            <ReferenceLine x={data.defaultRate} stroke={CHART_SEMANTIC.baseline} strokeDasharray="5 4" label={portfolioBaselineLabel(data.defaultRate)} />
                            <Bar fill={CHART_SEMANTIC.danger} dataKey="defaultRate" radius={[0, 6, 6, 0]} isAnimationActive={false}>
                              {chartData.map((group) => {
                                const color = group.defaultRate > data.defaultRate ? CHART_SEMANTIC.danger : CHART_SEMANTIC.neutral;
                                return <Cell key={group.group} fill={color} />;
                              })}
                              <LabelList dataKey="defaultRate" content={valueLabelContent({ horizontal: true, formatter: (value) => formatPct(Number(value)) })} />
                            </Bar>
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="mt-2 text-xs leading-5 text-muted-foreground">The dashed line marks the overall default rate of {formatPct(data.defaultRate)}.</p>
                    </>
                  ) : <div className="flex h-[270px] xl:h-[240px] items-center justify-center rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">No groups are available for this dimension.</div>}
                  </div>
                  {leader ? <MetricMini value={formatMultiplier(leader.multiplier)} label={`${leader.group}, ${EDA_FIELD_LABELS[dimension] ?? dimension}`} className="self-start" /> : null}
                </CardContent>
              </Card>
            </div>
          </>
        ) : null}

        {error ? <div className="flex items-start gap-2 rounded-lg border border-dashed border-danger/30 bg-danger/5 p-4 text-sm text-danger"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><p>{(error as { message?: string }).message ?? "Failed to load overview"}</p></div> : null}
      </div>
    </div>
    </FactsProvider>
  );
}

// Intent: keep the comparison metric tied to the selected dimension's loaded groups.
// Status: complete; next: none; blockers: none; confidence: sample and changed-baseline tests.
function dimensionLeader(groups: { group: string; count: number; defaultRate: number }[], baseline?: number) {
  if (baseline == null || !Number.isFinite(baseline) || baseline <= 0) return null;
  const eligible = groups.filter((group) => group.count > 0 && Number.isFinite(group.defaultRate));
  const leader = eligible.reduce<(typeof eligible)[number] | null>((best, group) =>
    best === null || group.defaultRate > best.defaultRate ? group : best, null);
  return leader ? { group: leader.group, multiplier: leader.defaultRate / baseline } : null;
}

function formatGroupTooltipLabel(_label: unknown, payload: unknown): string {
  if (!Array.isArray(payload)) return "";
  const row = (payload[0] as { payload?: { group?: string; count?: number } } | undefined)?.payload;
  if (!row?.group) return "";
  return row.count == null ? row.group : `${row.group} (n=${formatInt(row.count)})`;
}
