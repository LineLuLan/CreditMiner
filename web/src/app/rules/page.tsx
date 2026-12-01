"use client";

import * as React from "react";
import { GitBranch, Layers } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedTabs, SegmentedTabsList, SegmentedTabsTrigger } from "@/components/ui/tabs";
import {
  RuleGlossary,
  RuleFamilies,
  FamilyChart,
} from "@/components/rules/RuleEvidence";
import { useRuleFamilies } from "@/hooks/useRules";
import { useMiningReport } from "@/hooks/useMiningReport";
import { filterRuleFamilies, shortRuleName, strongestDefaultFamily } from "@/lib/rules-format";
import { formatDecimal, formatInt, formatMultiplier, formatPct1, sentenceCase } from "@/lib/format";
import { multiplierTone } from "@/lib/risk-direction";

type RuleCategory = "default" | "nonDefault";

export default function RulesPage() {
  const [minLift, setMinLift] = React.useState(1);
  const [category, setCategory] = React.useState<RuleCategory>("default");
  const minLiftId = React.useId();
  const defaults = useRuleFamilies("default");
  const nonDefaults = useRuleFamilies("nonDefault");
  const { data: report } = useMiningReport();
  const query = category === "default" ? defaults : nonDefaults;
  const { data, isLoading, error } = query;
  const allFamilies = data?.families ?? [];
  const maxLift = Math.max(
    1,
    Math.ceil(Math.max(1, ...allFamilies.map((family) => family.baseRule?.lift ?? 1)) * 100) / 100,
  );
  const families = filterRuleFamilies(allFamilies, minLift);
  const topFamily = strongestDefaultFamily(defaults.data?.families ?? []);
  const topDefault = topFamily?.baseRule;
  const topModifier = topFamily?.modifiers.slice().sort((a, b) => b.confidence - a.confidence)[0];

  return (
    <div className="flex min-w-0 flex-col">
      <Header />
      <main className="min-w-0 flex-1 space-y-5 p-4 pt-3 sm:p-5 sm:pt-4">
        <PageHeader title="Association Rules" controls={<>
              <SegmentedTabs
                value={category}
                onValueChange={(next) => {
                  setCategory(next as RuleCategory);
                  setMinLift(1);
                }}
                className="min-w-0"
              >
                <SegmentedTabsList className="grid h-auto w-full grid-cols-2" aria-label="Rule category">
                  <SegmentedTabsTrigger value="default">Default</SegmentedTabsTrigger>
                  <SegmentedTabsTrigger value="nonDefault">Non-default</SegmentedTabsTrigger>
                </SegmentedTabsList>
              </SegmentedTabs>
          <RuleGlossary />
        </>} />
        {defaults.isLoading ? <Skeleton className="h-48" /> : topDefault ? (
          <KpiCard
            variant="hero"
            icon={<GitBranch />}
            label={<><span className="block">Strongest well-supported family (base support &gt;= 2% of clients)</span>{sentenceCase(shortRuleName(topDefault))}</>}
            value={`${formatPct1(topDefault.confidence)} default`}
            delta={{ text: formatMultiplier(topDefault.lift), tone: multiplierTone(topDefault.lift) }}
            footnote={<>
              <p>n = {topDefault.lhsCount == null ? "-" : formatInt(topDefault.lhsCount)} clients, {topDefault.jointCount == null ? "-" : formatInt(topDefault.jointCount)} defaulted
                {topModifier ? `; adding ${topModifier.label} pushes it to ${formatPct1(topModifier.confidence)}` : ""}
              </p>
              <p>Portfolio baseline: {formatPct1(defaults.data?.baseline.defaultRate)} default.</p>
            </>}
          />
        ) : <Card><CardContent className="p-5 text-sm text-muted-foreground">
          {defaults.error ? "Rule evidence is unavailable." : "No default base rules meet the 2% support threshold."}
        </CardContent></Card>}

        <Card>
          <CardContent className="p-5">
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs text-muted-foreground">
                Filter by base lift. Combined-only families have no base lift and appear only at the
                minimum setting.
              </p>
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor={minLiftId}>Minimum family lift</Label>
                <span className="text-sm tabular-nums">{formatDecimal(minLift)}</span>
              </div>
              <Input
                id={minLiftId}
                type="range"
                min={1}
                max={maxLift}
                step={0.01}
                value={minLift}
                onChange={(event) => setMinLift(Number(event.target.value))}
                disabled={maxLift === 1}
                aria-valuemin={1}
                aria-valuemax={maxLift}
                aria-valuenow={minLift}
                aria-valuetext={formatMultiplier(minLift)}
              />
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <Skeleton className="h-80" />
        ) : error ? (
          <Card>
            <CardContent className="p-5 text-sm text-danger">
              {(error as { message?: string }).message ?? "Rules unavailable"}
            </CardContent>
          </Card>
        ) : (
          <>
            <section className="grid items-start gap-4 sm:grid-cols-2" aria-label="Rule metrics">
              <KpiCard icon={<Layers />} label={category === "default" ? "Families (default rules)" : "Families (non-default class)"} value={formatInt(families.length)} />
              <KpiCard icon={<GitBranch />}
                label={category === "default" ? "Rules (default class)" : "Rules (non-default class)"}
                value={formatInt(families.reduce((sum, family) => sum + family.memberCount, 0))}
              />
            </section>
            {report?.summary?.ruleCount != null && report.summary.familyCount != null ? (
              <p className="text-xs text-muted-foreground">
                All outcomes: {formatInt(report.summary.ruleCount)} rules in {formatInt(report.summary.familyCount)} families
              </p>
            ) : null}
            {families.length && data ? (
              <>
                <FamilyChart
                  families={families}
                  baseline={data.baseline.defaultRate}
                  outcome={category}
                />
                <RuleFamilies families={families} outcome={category} methodology={report?.methodology?.associationRules} />
              </>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>No matching rules</CardTitle>
                  <CardDescription>
                    Lower the minimum lift or choose another category.
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
