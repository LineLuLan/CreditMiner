import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { formatPct } from "@/lib/format";
import { segmentWidths } from "./visual-model";

export interface BarSegment { label: string; share: number; color: string; description?: string }
interface SegmentedBarProps extends HTMLAttributes<HTMLDivElement> { segments: readonly BarSegment[] }

export function SegmentedBar({ segments, className, ...props }: SegmentedBarProps) {
  const widths = segmentWidths(segments.map((segment) => segment.share));
  return <div role="img" aria-label={segments.map((segment) => `${segment.label}: ${formatPct(segment.share)}`).join("; ")}
    className={cn("flex h-5 w-full overflow-hidden rounded-full bg-muted", className)} {...props}>
    {segments.map((segment, i) => <span key={segment.label} className="h-full shrink-0"
      style={{ width: `${widths[i]}%`, backgroundColor: segment.color }} />)}
  </div>;
}

export function LegendGrid({ segments, columns = "auto", className }: { segments: readonly BarSegment[]; columns?: 1 | "auto"; className?: string }) {
  return <dl data-legend-grid="" className={cn("grid gap-4", columns === 1 ? "grid-cols-1" : "grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]", className)}>
    {segments.map((segment) => <div key={segment.label} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2">
      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} aria-hidden />
      <dt className="min-w-0 flex-1 whitespace-nowrap text-[13px] text-muted-foreground">{segment.label}</dt>
      <dd className="whitespace-nowrap text-sm font-semibold tabular-nums">{formatPct(segment.share)}</dd>
      {segment.description ? <dd className="col-start-2 col-span-2 truncate text-xs leading-5 text-muted-foreground" title={segment.description}>{segment.description}</dd> : null}
    </div>)}
  </dl>;
}
