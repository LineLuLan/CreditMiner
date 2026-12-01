import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CHART_SEMANTIC } from "@/lib/chart-theme";
import { formatCount, formatDecimal, formatPct, sentenceCase } from "@/lib/format";
import { multiplierTone } from "@/lib/risk-direction";
import { SoftChip } from "@/components/ui/soft-chip";
import { humanisePattern } from "@/lib/sequence-format";
import type { SequencePattern } from "@/types/api.types";

export function PatternBars({ patterns }: { patterns: SequencePattern[] }) {
  const rows = patterns.slice(0, 5);
  return (
    <Card className="min-w-0">
      <CardHeader>
        <h2 className="text-base font-semibold">Top {formatCount(rows.length)} default patterns</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Share of each group with the pattern. Every bar uses the same 0 to 100% scale.
        </p>
      </CardHeader>
      <CardContent className="space-y-5 px-5 pb-5">
        {rows.length ? (
          rows.map((pattern, index) => (
            <div key={`${pattern.pattern}-${index}`} className="min-w-0 space-y-2">
              <p className="break-words text-sm font-semibold leading-6">
                {sentenceCase(pattern.familyStory || humanisePattern(pattern).text)}
              </p>
              <p className="break-words text-xs leading-5 text-muted-foreground">
                {humanisePattern(pattern).text}
              </p>
              <SoftChip tone={multiplierTone(pattern.groupPrevalenceRatio ?? pattern.ratio)}>
                {formatDecimal(pattern.groupPrevalenceRatio ?? pattern.ratio, 1)}x more common among defaulters
              </SoftChip>
              <SupportBar
                label="Default"
                value={pattern.supportDefault}
                color={CHART_SEMANTIC.danger}
              />
              <SupportBar
                label="Non-default"
                value={pattern.supportNonDefault}
                color={CHART_SEMANTIC.neutral}
              />
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No patterns are available for comparison.</p>
        )}
      </CardContent>
    </Card>
  );
}

function SupportBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="grid grid-cols-[5rem_minmax(0,1fr)_3.5rem] items-center gap-2 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <div className="h-4 overflow-hidden rounded-r-md bg-muted/50" aria-hidden="true">
        <div
          className="h-full rounded-r-md"
          style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-right tabular-nums">{formatPct(value)}</span>
    </div>
  );
}
