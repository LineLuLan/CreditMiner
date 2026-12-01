"use client";

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SoftChip } from "@/components/ui/soft-chip";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { sentenceCase } from "@/lib/format";

export interface KpiCardProps {
  icon?: ReactNode; label: ReactNode; value: ReactNode;
  delta?: { text: ReactNode; tone: "up" | "down" | "danger" | "neutral" };
  info?: string; footnote?: ReactNode; variant?: "default" | "hero"; className?: string;
  density?: "default" | "compact";
  /** Compatibility with the previous charts/KPICard API. */
  hint?: ReactNode; trend?: "up" | "down" | "flat";
}

export function KpiCard({ icon, label, value, delta, info, footnote, variant = "default", density = "default", className, hint, trend }: KpiCardProps) {
  const hero = variant === "hero";
  const compact = density === "compact";
  const direction = delta?.tone ?? trend;
  const Arrow = direction === "up" || direction === "danger" ? ArrowUpRight : direction === "down" ? ArrowDownRight : ArrowRight;
  return <Card data-kpi-card="" className={cn("flex min-w-0 self-start flex-col gap-2 p-5", hero && "kpi-hero border-transparent p-6 text-hero-foreground", compact && "gap-1.5 p-4", className)}>
    {icon || info ? <div className="flex items-center justify-between gap-3">
      {icon ? <span data-kpi-icon className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary/10 text-primary [&>svg]:h-5 [&>svg]:w-5", hero && "bg-hero-foreground/15 text-hero-foreground", compact && "h-9 w-9")}>{icon}</span> : <span />}
      {info ? <TooltipProvider><Tooltip><TooltipTrigger asChild>
        <button type="button" aria-label="Metric information" className={cn("flex h-8 w-8 items-center justify-center rounded-control text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", hero && "text-hero-foreground")}><Info className="h-4 w-4" aria-hidden /></button>
      </TooltipTrigger><TooltipContent>{info}</TooltipContent></Tooltip></TooltipProvider> : null}
    </div> : null}
    <div data-kpi-body className={compact ? "space-y-1.5" : "space-y-2"}>
      <div data-kpi-label className={cn("text-[13px] leading-5 text-muted-foreground", hero && "text-hero-foreground", compact && "text-[12px]")}>{typeof label === "string" ? sentenceCase(label) : label}</div>
      <div className="flex flex-wrap items-center gap-2"><div className={cn("kpi-value min-w-0 max-w-full break-normal max-sm:text-[28px]", compact && "text-[28px]")}>{value}</div>
        {!delta && trend ? <Arrow className="h-4 w-4 text-muted-foreground" aria-hidden /> : null}
      </div>
    </div>
    {delta ? <SoftChip tone={delta.tone === "danger" ? "danger" : "neutral"} data-risk-tone={delta.tone === "danger" ? "danger" : "neutral"}
      className={cn("w-fit", hero && "bg-hero-foreground/15 text-hero-foreground")}>
      <Arrow className={cn("h-3.5 w-3.5 shrink-0", !hero && (delta.tone === "danger" ? "text-danger" : "text-muted-foreground"))} aria-hidden />{delta.text}
    </SoftChip> : null}
    {footnote ?? hint ? <div className={cn("text-xs leading-5 text-muted-foreground", hero && "text-hero-foreground")}>{footnote ?? hint}</div> : null}
  </Card>;
}
