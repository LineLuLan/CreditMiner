"use client";

import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Boxes, TrendingUp, UserMinus, Users } from "lucide-react";
import { SoftChip } from "@/components/ui/soft-chip";
import { KpiCard } from "@/components/ui/kpi-card";
import { CardContent } from "@/components/ui/card";
import { useClusters } from "@/hooks/useClusters";
import { useFacts } from "@/hooks/useFacts";
import { formatInt, formatPct } from "@/lib/utils";
import { formatMultiplier } from "@/lib/format";
import type { EvaluationVariant, MiningReport } from "@/types/api.types";
import { ReportDetails, ReportSection } from "./ReportPrimitives";
import { DEFAULT_SELECTION_RULE } from "./report-copy";
import { modelLabel } from "./model-labels";

export function findBestVariant(report: MiningReport): EvaluationVariant | undefined {
  const selected = report.classification.evaluation?.bestVariant;
  const variants = report.classification.evaluation?.variants ?? [];
  return (
    variants.find(
      (variant) => variant.algo === selected?.algo && variant.variant === selected?.variant,
    ) ??
    // Fallback mirrors the API selection rule: CV F1 (Default=Yes) first, CV ROC AUC as the tiebreaker.
    variants
      .filter((variant) => variant.cv?.f1Default != null)
      .sort(
        (a, b) =>
          (b.cv?.f1Default ?? -1) - (a.cv?.f1Default ?? -1) ||
          (b.cv?.rocAuc ?? -1) - (a.cv?.rocAuc ?? -1),
      )[0]
  );
}

export function findDeployedVariant(report: MiningReport): EvaluationVariant | undefined {
  return (report.classification.evaluation?.variants ?? []).find(
    (variant) => variant.isCanonical && variant.algo?.toLowerCase() === "randomforest",
  );
}

export function modelDeploymentStatement(report: MiningReport, includeSelectionRule = true): string {
  const best = findBestVariant(report);
  const deployed = findDeployedVariant(report);
  const bestName = modelLabel(best?.algo ?? report.classification.bestModel, best?.variant ?? report.classification.bestVariant);
  const selectionRule = report.classification.evaluation?.bestVariant?.selectionRule ?? DEFAULT_SELECTION_RULE;
  const deployedName = modelLabel(
    deployed?.algo ?? report.classification.bestModel,
    deployed?.variant ?? "canonical",
  );
  return `${bestName} is the selected model${includeSelectionRule ? ` under the rule: ${selectionRule}` : ""}. The prediction API uses ${deployedName}.`;
}

export function ExecutiveSummary({
  report, id = "section-1-1", title = "1.1 Summary of results", level = 3,
}: { report: MiningReport; id?: string; title?: string; level?: 2 | 3 | 4 }) {
  const { data: enrichedClusters } = useClusters();
  const personas = enrichedClusters ?? report.clustering.clusters;
  const { getFact } = useFacts({ report, clusters: personas });
  const defaultRate = getFact("default-rate").value ?? report.dataset.defaultRate;
  const totalClients = getFact("total-clients").value ?? report.dataset.totalRows;
  const defaultCount = getFact("default-count").value ?? report.dataset.defaultCustomers;
  const highestRisk = [...personas]
    .sort((a, b) =>
      (getFact("default-rate-cluster-" + b.clusterId).value ?? b.defaultRate) -
      (getFact("default-rate-cluster-" + a.clusterId).value ?? a.defaultRate),
    )[0];
  const anomalyCount = report.anomalies.combinedAnomalyCount ?? report.anomalies.dbAnomalyCount;
  const best = findBestVariant(report);

  return (
      <ReportSection
        id={id}
        title={title}
        level={level}
        takeaway="Behavior, persona, and model results show where to review risk."
      >
        <div className="break-inside-avoid overflow-hidden rounded-control bg-muted/40">
          <CardContent className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SoftChip>CRISP-DM report</SoftChip>
            </div>

            <div className="grid grid-cols-2 items-start gap-3 xl:grid-cols-3">
              <SummaryMetric
                icon={UserMinus}
                label="Default rate"
                value={formatPct(defaultRate)}
                note={`${formatInt(defaultCount)} clients`}
              />
              <ModelScoreTile variant={best} fallback={report.classification.bestModel}
                f1={getFact("selected-model-holdout-f1").value ?? best?.test?.f1Default}
                rocAuc={getFact("selected-model-holdout-auc").value ?? best?.test?.rocAuc}
              />
              <SummaryMetric
                icon={Boxes}
                className="max-sm:col-span-2"
                label="Highest-default persona"
                value={highestRisk ? formatPct(getFact("default-rate-cluster-" + highestRisk.clusterId).value ?? highestRisk.defaultRate) : "n/a"}
                note={highestRisk ? `${highestRisk.displayName ?? highestRisk.personaName} - ${formatInt(personas.length)} personas` : "No persona"}
              />
              <SummaryMetric
                icon={TrendingUp}
                className="max-sm:col-span-2"
                label="Top rule lift"
                value={formatMultiplier(report.summary?.topRuleLift ?? report.rules.maxLift)}
                note={`${formatInt(report.summary?.ruleCount ?? report.rules.totalRules)} rules${report.summary?.familyCount == null ? "" : ` in ${formatInt(report.summary.familyCount)} families`}`}
              />
              <SummaryMetric
                icon={AlertTriangle}
                className="max-sm:col-start-2 max-sm:row-start-2"
                label="Anomalies"
                value={formatInt(anomalyCount)}
                note={
                  report.anomalies.combinedAnomalyPct == null
                    ? undefined
                    : formatPct(report.anomalies.combinedAnomalyPct)
                }
              />
              <SummaryMetric
                icon={Users}
                className="max-sm:col-span-2"
                label="Clients"
                value={formatInt(totalClients)}
                note={`${report.clustering.bestK} personas`}
              />
            </div>

            <p className="text-sm font-medium leading-6">{modelDeploymentStatement(report)}</p>
            <div className="report-running-line pt-3 text-xs text-muted-foreground">
              CreditMiner report. Generated {formatReportDate(report.generatedAt)}.
            </div>
          </CardContent>
        </div>
        {report.warnings.length > 0 ? (
          <ReportDetails label="Data warnings">
            <ul className="space-y-2">
              {report.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </ReportDetails>
        ) : null}
      </ReportSection>
  );
}

function ModelScoreTile({ variant, fallback, f1, rocAuc }: {
  variant?: EvaluationVariant; fallback: string; f1?: number | null; rocAuc?: number | null;
}) {
  const scores = [
    ["F1", f1],
    ["ROC-AUC", rocAuc],
    ["PR-AUC", variant?.test?.prAuc],
  ] as const;
  return (
    <KpiCard
      icon={<TrendingUp aria-hidden />}
      label="Best model"
      value={<span className="block text-lg leading-6">{modelLabel(variant?.algo ?? fallback, variant?.variant)}</span>}
      className="break-inside-avoid rounded-[var(--radius-control)] bg-transparent p-4 shadow-none max-sm:col-span-2 max-sm:row-start-1"
      footnote={<div className="flex items-center justify-between gap-2">
        {scores.map(([label, score]) => <ScoreRing key={label} label={label} score={score} />)}
      </div>}
    />
  );
}

function ScoreRing({ label, score }: { label: string; score?: number | null }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const bounded = Math.min(Math.max(score ?? 0, 0), 1);
  return (
    <div className="min-w-0 text-center">
      <div className="relative mx-auto h-14 w-14" aria-label={`${label} ${formatScore(score)}`}>
        <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90" aria-hidden="true">
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth="4"
          />
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - bounded)}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums">
          {score == null ? "n/a" : formatPct(score, 1)}
        </span>
      </div>
      <p className="mt-1 truncate text-[10px] font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

function SummaryMetric({
  icon: Icon,
  label,
  value,
  note,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  note?: string;
  className?: string;
}) {
  return (
    <KpiCard icon={<Icon aria-hidden />} label={label} value={value} footnote={note}
      className={`break-inside-avoid rounded-[var(--radius-control)] bg-transparent p-4 shadow-none ${className}`} />
  );
}

function formatScore(value?: number | null): string {
  return value == null ? "not available" : formatPct(value);
}

export function formatReportDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}
