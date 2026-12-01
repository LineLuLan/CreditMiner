"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Info } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, ResponsiveContainer, Text, XAxis, YAxis } from "recharts";
import { SoftChip } from "@/components/ui/soft-chip";
import { OutlineIconButton } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CHART_GRID_PROPS, CHART_SEMANTIC, HORIZONTAL_BAR_RADIUS, portfolioBaselineLabel, valueLabelContent } from "@/lib/chart-theme";
import { CHART_AXIS_TICK } from "@/components/charts/chart-theme";
import { formatInt, formatMultiplier, formatPct1, sentenceCase } from "@/lib/format";
import { multiplierTone, riskTone } from "@/lib/risk-direction";
import { shortRuleName } from "@/lib/rules-format";
import type { RuleFamily } from "@/lib/schemas";
import type { MiningReport } from "@/types/api.types";

type Outcome = "default" | "nonDefault";
type RulesMethodology = NonNullable<MiningReport["methodology"]>["associationRules"];

/**
 * Intent: every ranked view follows base lift, independent of API support order.
 * Status: shared by charts, cards and report tables; synthetic families stay last.
 * Next: retain this order if the API changes. Blockers: none.
 * Confidence: rendering regressions cover both outcomes and cached-data immutability.
 */
export function rankRuleFamilies(families: RuleFamily[]): RuleFamily[] {
  return [...families].sort((a, b) => {
    if (!a.baseRule) return b.baseRule ? 1 : 0;
    if (!b.baseRule) return -1;
    return b.baseRule.lift - a.baseRule.lift;
  });
}

export function RuleGlossary() {
  return (
    <details className="text-sm">
      <OutlineIconButton asChild icon={<Info aria-hidden />}><summary className="cursor-pointer">Metrics</summary></OutlineIconButton>
      <dl className="mt-2 space-y-2">
        <div>
          <dt className="font-medium">Support</dt>
          <dd>Share of all clients matching both the conditions and outcome.</dd>
        </div>
        <div>
          <dt className="font-medium">Confidence</dt>
          <dd>Outcome rate among clients matching the conditions.</dd>
        </div>
        <div>
          <dt className="font-medium">Counts</dt>
          <dd>Clients match the conditions; Defaults or Non-defaults also match the outcome. A dash means the client count is unavailable.</dd>
        </div>
        <div>
          <dt className="font-medium">Lift</dt>
          <dd>Confidence divided by the portfolio rate for that outcome.</dd>
        </div>
      </dl>
    </details>
  );
}

export function RuleFootnote({ methodology }: { methodology?: RulesMethodology }) {
  const defaultSupport = methodology?.defaultPass?.finalSupport;
  const nonDefaultSupport = methodology?.nonDefaultPass?.finalSupport;
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      <p>Confidence is the outcome rate among clients matching the condition.</p>
      <p>Lift compares it with the portfolio rate.</p>
      <p>
        Modifiers are mined together with the base condition (Apriori{defaultSupport != null && nonDefaultSupport != null
          ? `, minimum support ${formatPct1(defaultSupport)} default / ${formatPct1(nonDefaultSupport)} non-default`
          : ""}).
      </p>
    </div>
  );
}

export function upliftText(value: number | null): string {
  return value === null ? "n/a" : `${value >= 0 ? "+" : ""}${value.toFixed(1)} pp`;
}

export function FamilyChart({
  families,
  baseline,
  outcome,
}: {
  families: RuleFamily[];
  baseline: number;
  outcome: Outcome;
}) {
  const bases = rankRuleFamilies(families).flatMap((family) => family.baseRule
    ? [{ label: shortRuleName(family.baseRule), confidence: family.baseRule.confidence }]
    : []);
  const rate = outcome === "default" ? baseline : 1 - baseline;
  const color = outcome === "default" ? CHART_SEMANTIC.danger : CHART_SEMANTIC.neutral;
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Base conditions ranked</CardTitle>
        <CardDescription>
          Ranked by lift over the portfolio rate. Bars show confidence; the dashed line shows the portfolio outcome rate.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {bases.length ? (
          <div className="min-w-0" role="img" aria-label="Ranked base rule confidence">
            <ResponsiveContainer width="100%" height={bases.length * 52 + 64}>
              <BarChart data={bases} layout="vertical" margin={{ top: 28, right: 64, bottom: 8, left: 0 }}>
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis type="number" domain={[0, 1]} ticks={[0, 0.5, 1]} tick={CHART_AXIS_TICK} tickFormatter={formatPct1} />
                <YAxis type="category" dataKey="label" width={128} interval={0}
                  tick={({ x, y, payload }) => <Text x={x} y={y} width={120} textAnchor="end" verticalAnchor="middle" fill={CHART_AXIS_TICK.fill} fontSize={11} aria-label={payload.value}>{payload.value}</Text>} />
                <ReferenceLine x={rate} stroke={CHART_SEMANTIC.baseline} strokeDasharray="5 4" label={portfolioBaselineLabel(rate)} />
                <Bar dataKey="confidence" fill={color} radius={HORIZONTAL_BAR_RADIUS} maxBarSize={20} isAnimationActive={false}>
                  <LabelList dataKey="confidence" content={valueLabelContent({ horizontal: true, formatter: formatPct1 })} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No standalone base conditions meet this filter.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function RuleFamilies({ families, outcome, methodology }: { families: RuleFamily[]; outcome: Outcome; methodology?: RulesMethodology }) {
  const ranked = rankRuleFamilies(families);
  const singleConditions = ranked.filter((family) => family.baseRule && !family.modifiers.length);
  const combined = ranked.filter((family) => family.baseRule && family.modifiers.length);
  const synthetic = ranked.filter((family) => !family.baseRule);
  return (
    <section aria-label="Rule families" className="space-y-3">
      <h2 className="text-lg font-semibold">Rule families</h2>
      <div className={`min-w-0 gap-4${combined.length > 1 ? " md:columns-2" : ""}`}>
        {combined.map((family) => (
          <FamilyCard key={family.familyId} family={family} outcome={outcome} />
        ))}
      </div>
      {singleConditions.length ? (
        <Card>
          <CardHeader><CardTitle className="text-base">Single-condition families</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b">
                  <th className="table-head py-2 text-left">Condition</th>
                  <th className="table-head p-2 text-right">Confidence</th>
                  <th className="table-head p-2 text-right">Lift</th>
                  <th className="table-head p-2 text-right">Clients</th>
                  <th className="table-head hidden py-2 text-right sm:table-cell">{outcome === "default" ? "Defaults" : "Non-defaults"}</th>
                </tr></thead>
                <tbody>{singleConditions.map((family) => {
                  const base = family.baseRule!;
                  return <tr key={family.familyId} className="border-b last:border-0">
                    <td className="py-3 pr-3 font-medium">{shortRuleName(base)}</td>
                    <td className={`p-2 text-right tabular-nums ${outcome === "default" ? "text-danger" : "text-foreground"}`}>{formatPct1(base.confidence)}</td>
                    <td className="p-2 text-right"><SoftChip tone={multiplierTone(base.lift, outcome === "default")}>{formatMultiplier(base.lift)} lift</SoftChip></td>
                    <td className="p-2 text-right tabular-nums">{base.lhsCount == null ? "-" : formatInt(base.lhsCount)}</td>
                    <td className="hidden py-2 text-right tabular-nums sm:table-cell">{base.jointCount == null ? "-" : formatInt(base.jointCount)}</td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}
      {synthetic.length ? (
        <div className={`min-w-0 gap-4${synthetic.length > 1 ? " md:columns-2" : ""}`}>
          {synthetic.map((family) => <FamilyCard key={family.familyId} family={family} outcome={outcome} />)}
        </div>
      ) : null}
      <RuleFootnote methodology={methodology} />
    </section>
  );
}

function FamilyCard({ family, outcome }: { family: RuleFamily; outcome: Outcome }) {
  const [expanded, setExpanded] = React.useState(false);
  const base = family.baseRule;
  const modifiers = expanded ? family.modifiers : family.modifiers.slice(0, 3);
  return (
    <Card className="mb-4 min-w-0 break-inside-avoid">
      <CardHeader>
        <CardTitle className="break-words text-base">
          {sentenceCase(base ? shortRuleName(base) : family.label)}
        </CardTitle>
        {base ? (
          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <span className={`text-3xl font-semibold ${outcome === "default" ? "text-danger" : "text-foreground"}`}>
              {formatPct1(base.confidence)}
            </span>
            <SoftChip tone={multiplierTone(base.lift, outcome === "default")}>{formatMultiplier(base.lift)} lift</SoftChip>
            <span className="text-sm text-muted-foreground">n = {base.lhsCount == null ? "-" : formatInt(base.lhsCount)} clients</span>
            <span className="text-sm text-muted-foreground">{outcome === "default" ? "Defaults" : "Non-defaults"}: {base.jointCount == null ? "-" : formatInt(base.jointCount)}</span>
          </div>
        ) : (
          <CardDescription>Combined rules only; no standalone base rate was mined.</CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {modifiers.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b">
                  <th className="table-head py-2 text-left">Modifier</th>
                  <th className="table-head p-2 text-right">
                    {outcome === "default" ? "Default rate" : "Non-default rate"}
                  </th>
                  <th className="table-head p-2 text-right">vs family</th>
                  <th className="table-head p-2 text-right">Clients</th>
                  <th className="table-head hidden py-2 text-right sm:table-cell">{outcome === "default" ? "Defaults" : "Non-defaults"}</th>
                </tr>
              </thead>
              <tbody>
                {modifiers.map((modifier) => (
                  <tr key={modifier.ruleId} className="border-b last:border-0">
                    <td className="py-2 pr-2" title={modifier.conditionText}>
                      {modifier.label}
                    </td>
                    <td className="p-2 text-right tabular-nums">
                      {formatPct1(modifier.confidence)}
                    </td>
                    <td className="whitespace-nowrap p-2 text-right tabular-nums">
                      <SoftChip tone={outcome === "default" && base ? riskTone("defaultRate", modifier.upliftPp) : "neutral"}>
                        {upliftText(base ? modifier.upliftPp : null)}
                      </SoftChip>
                    </td>
                    <td className="p-2 text-right tabular-nums">
                      {modifier.lhsCount == null ? "-" : formatInt(modifier.lhsCount)}
                    </td>
                    <td className="hidden py-2 text-right tabular-nums sm:table-cell">
                      {formatInt(modifier.jointCount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No modifier changes this rate at the mining thresholds.
          </p>
        )}
        {family.modifiers.length > 3 && (
          <OutlineIconButton
            icon={expanded ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            className="min-h-11 rounded-md border px-3 text-xs font-medium"
          >
            {expanded ? "Show top 3" : `Show all ${family.modifiers.length}`}
          </OutlineIconButton>
        )}
      </CardContent>
    </Card>
  );
}
