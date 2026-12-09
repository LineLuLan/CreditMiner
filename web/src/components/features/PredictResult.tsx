"use client";

import * as React from "react";
import { Cpu, Sparkles, Target, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KpiCard } from "@/components/ui/kpi-card";
import { SoftChip } from "@/components/ui/soft-chip";
import { CHART_SEMANTIC, highlightTint, personaIdentityColor } from "@/lib/chart-theme";
import { formatPct1 } from "@/lib/format";
import { featureLabel } from "@/lib/constants";
import type { PredictResponse } from "@/types/api.types";

/**
 * Intent: share the KPI anatomy without changing prediction or driver semantics.
 * Status: probability, tier, persona and model remain response-backed.
 * Next: preserve model-level importance wording. Blockers: none.
 * Confidence: sample-backed layout assertions cover the displayed values.
 */
export function PredictResult({
  data,
  previousDefaultProb,
  resultRef,
}: {
  data: PredictResponse;
  previousDefaultProb: number | null;
  resultRef: React.Ref<HTMLDivElement>;
}) {
  const riskTone = data.riskTier === "High" ? "danger" : data.riskTier === "Medium" ? "warning" : "neutral";

  return (
    <div
      ref={resultRef}
      className="min-w-0 scroll-mt-4 space-y-5 break-words outline-none"
      data-testid="predict-result"
      tabIndex={-1}
      aria-live="polite"
      aria-atomic="true"
    >
      <KpiCard
        variant="hero"
        icon={<Target aria-hidden />}
        label="Default probability"
        value={formatPct1(data.defaultProb)}
        footnote={<div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <SoftChip tone={riskTone} className="bg-hero-foreground/15 text-hero-foreground" data-risk-tone={riskTone}>{data.riskTier} risk</SoftChip>
            <LabelBadge label={data.label} />
          </div>
          {previousDefaultProb !== null ? (
            <p className="font-medium tabular-nums">was {formatPct1(previousDefaultProb)} -&gt; now {formatPct1(data.defaultProb)}</p>
          ) : null}
          <p>Scores above 0.5 predict Yes. Scores of 0.5 or below predict No, the same tie rule as the Weka evaluation in the report.</p>
        </div>}
      />

      <div className="grid min-w-0 gap-4">
        <KpiCard
          icon={<Users aria-hidden />}
          label="Nearest persona"
          value={data.cluster >= 0 ? <span className="flex items-start gap-2 text-xl leading-snug">
            <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: personaIdentityColor(data.clusterName) }} />
            {data.clusterName}
          </span> : <span className="text-xl">Unavailable</span>}
          footnote={data.cluster >= 0 ? "Clients in this persona show similar payment and risk behaviour." : "Cluster lookup unavailable."}
        />
        <KpiCard icon={<Cpu aria-hidden />} label="Model used" value={<span className="block break-all text-xl leading-snug">{data.modelUsed}</span>} />
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-base">
              <span className="grid h-10 w-10 place-items-center rounded-control bg-primary-100 text-primary"><Sparkles className="h-5 w-5" aria-hidden /></span>
              Recommendation
            </CardTitle>
          </CardHeader>
          <CardContent><p className="text-sm leading-relaxed">{data.recommendation}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top model drivers</CardTitle>
          <CardDescription>
            {data.importanceMethod ?? "Model-level feature importance (method unavailable)"}
            <span className="mt-1 block">Drivers are model-level importances, not per-client explanations.</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.topFeatures.map((f, idx) => (
            <FeatureBar
              key={f.name}
              rank={idx + 1}
              name={featureLabel(f.name)}
              value={f.contribution}
              max={maxContribution(data.topFeatures)}
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function maxContribution(features: PredictResponse["topFeatures"]): number {
  return features.reduce((m, f) => Math.max(m, Math.abs(f.contribution)), 0) || 1;
}

function LabelBadge({ label }: { label: string }) {
  const tone = label === "Yes" ? "danger" : "neutral";
  return <SoftChip tone={tone} className="bg-hero-foreground/15 text-hero-foreground" data-risk-tone={tone}>
    Default next month: <span className="font-bold">{label}</span>
  </SoftChip>;
}

function FeatureBar({
  rank,
  name,
  value,
  max,
}: {
  rank: number;
  name: string;
  value: number;
  max: number;
}) {
  const pct = Math.max(2, Math.round((Math.abs(value) / max) * 100));
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const raf = requestAnimationFrame(() => setWidth(pct));
    return () => cancelAnimationFrame(raf);
  }, [pct]);
  return (
    <div className="space-y-1">
      <div className="flex min-w-0 items-baseline justify-between gap-2 text-xs">
        <span className="flex min-w-0 items-center gap-2 font-medium">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
            {rank}
          </span>
          {name}
        </span>
        <span className="tabular-nums text-muted-foreground">{formatPct1(value)}</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500"
          style={{ width: `${width}%`, backgroundColor: Math.abs(value) === max ? highlightTint(CHART_SEMANTIC.primary) : CHART_SEMANTIC.primary }}
        />
      </div>
    </div>
  );
}
