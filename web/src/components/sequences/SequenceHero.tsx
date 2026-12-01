import { GitBranch } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { Card, CardContent } from "@/components/ui/card";
import { formatDecimal, formatPct, sentenceCase } from "@/lib/format";
import { multiplierTone } from "@/lib/risk-direction";
import { humanisePattern } from "@/lib/sequence-format";
import type { SequencePattern } from "@/types/api.types";

export function SequenceHero({ pattern }: { pattern?: SequencePattern }) {
  if (!pattern)
    return (
      <Card>
        <CardContent className="p-5 text-sm">
          No default-associated patterns are available.
        </CardContent>
      </Card>
    );
  return (
    <KpiCard variant="hero" icon={<GitBranch />}
      label={<><span className="block">Leading default pattern</span>{sentenceCase(pattern.familyStory || humanisePattern(pattern).text)}</>}
      value={`${formatPct(pattern.supportDefault)} of defaulters`}
      delta={{ text: `${formatDecimal(pattern.groupPrevalenceRatio ?? pattern.ratio, 1)}x more common among defaulters`, tone: multiplierTone(pattern.groupPrevalenceRatio ?? pattern.ratio) }}
      footnote={<div className="space-y-2">
        <p>vs {formatPct(pattern.supportNonDefault)} of non-defaulters</p>
        <p className="break-words text-sm leading-6">
          Exact pattern: {humanisePattern(pattern).text}
        </p>
        {pattern.ci95 && (pattern.ci95.supportDefault || pattern.ci95.supportNonDefault) ? (
          <p className="break-words text-xs leading-5">
            95% confidence intervals: {[
              pattern.ci95.supportDefault
                ? `default ${formatPct(pattern.ci95.supportDefault.low)} - ${formatPct(pattern.ci95.supportDefault.high)}`
                : null,
              pattern.ci95.supportNonDefault
                ? `non-default ${formatPct(pattern.ci95.supportNonDefault.low)} - ${formatPct(pattern.ci95.supportNonDefault.high)}`
                : null,
            ].filter(Boolean).join("; ")}.
          </p>
        ) : null}
        <p className="max-w-3xl text-sm leading-6">
          Pattern prevalence compares the two groups; it is not a prediction for an individual
          client.
        </p>
      </div>}
    />
  );
}
