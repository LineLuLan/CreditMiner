import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { MetricMini } from "@/components/ui/metric-mini";
import { formatPct, sentenceCase } from "@/lib/format";
import { humanisePattern } from "@/lib/sequence-format";
import type { SequencePattern } from "@/types/api.types";

export function PatternTable({ patterns }: { patterns: SequencePattern[] }) {
  const rows = patterns;
  return (
    <Card className="min-w-0">
      <CardHeader>
        <h2 className="text-base font-semibold">More common in non-default</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Share of each group with the representative pattern.
        </p>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        {rows.length ? (
          <ul className="space-y-4">
            {rows.map((pattern) => (
              <li key={pattern.pattern} className="space-y-2">
                <p className="break-words text-sm font-semibold leading-6">
                  {sentenceCase(pattern.familyStory || humanisePattern(pattern).text)}
                </p>
                <p className="break-words text-xs leading-5 text-muted-foreground">
                  {humanisePattern(pattern).text}
                </p>
                <dl className="grid grid-cols-2 gap-4 text-xs">
                  <div><dt className="sr-only">Non-default</dt><dd><MetricMini label="Non-default" value={formatPct(pattern.supportNonDefault)} /></dd></div>
                  <div><dt className="sr-only">Default</dt><dd><MetricMini label="Default" value={<span className="text-danger">{formatPct(pattern.supportDefault)}</span>} /></dd></div>
                </dl>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No non-default patterns are available.</p>
        )}
      </CardContent>
    </Card>
  );
}
