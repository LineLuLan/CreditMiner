import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { sentenceCase } from "@/lib/format";

export function MetricMini({ value, label, className }: { value: ReactNode; label: ReactNode; className?: string }) {
  return <div data-metric-mini="" className={cn("min-w-0 space-y-2 rounded-control bg-muted/40 p-4", className)}>
    <div className="kpi-value whitespace-nowrap">{value}</div>
    <p className="text-[13px] leading-5 text-muted-foreground">{typeof label === "string" ? sentenceCase(label) : label}</p>
  </div>;
}
