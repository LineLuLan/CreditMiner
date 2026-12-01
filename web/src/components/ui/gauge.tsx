import type { ReactNode } from "react";
import { gaugeGeometry } from "./visual-model";
import { formatDecimal } from "@/lib/format";

export interface GaugeProps {
  value: number | null; max?: number; ticks?: number[]; target?: number | null;
  label: string; caption?: ReactNode; valueLabel?: ReactNode; targetLabel?: ReactNode;
}

export function Gauge({ value, max = 100, ticks, target, label, caption, valueLabel, targetLabel }: GaugeProps) {
  const geometry = gaugeGeometry(value, max, ticks, target);
  return <figure className="min-w-0 space-y-2 text-center">
    <div className="relative mx-auto w-full max-w-80">
      <svg viewBox="0 0 240 150" className="w-full" role="img"
        aria-label={`${label}: ${geometry.ratio == null ? "n/a" : formatDecimal(value, 1)} of ${max}${geometry.targetRatio == null ? "" : `; target ${formatDecimal(target, 1)}`}`}>
        <path d="M 40 120 A 80 80 0 0 1 200 120" pathLength="100" fill="none" stroke="hsl(var(--muted))" strokeWidth="18" />
        {geometry.ratio != null ? <path d="M 40 120 A 80 80 0 0 1 200 120" pathLength="100" fill="none"
          stroke="hsl(var(--primary))" strokeWidth="18" strokeDasharray={`${geometry.ratio * 100} 100`} /> : null}
        {geometry.targetStart && geometry.targetEnd ? <line x1={geometry.targetStart.x} y1={geometry.targetStart.y}
          x2={geometry.targetEnd.x} y2={geometry.targetEnd.y} stroke="hsl(var(--foreground))" strokeWidth="2" strokeDasharray="3 2" /> : null}
        {geometry.ticks.map((tick) => <text key={tick.value} x={tick.x} y={tick.y} dy={tick.value === 0 || tick.value === max ? "1.3em" : "-0.4em"}
          textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="10">{formatDecimal(tick.value, 0)}</text>)}
      </svg>
      <div className="absolute inset-x-10 bottom-[18%] kpi-value">{geometry.ratio == null ? "n/a" : valueLabel ?? formatDecimal(value, 1)}</div>
    </div>
    {targetLabel || caption ? <figcaption className="space-y-2">
      {targetLabel ? <div className="text-[13px] leading-5 text-muted-foreground">{targetLabel}</div> : null}
      {caption ? <div className="text-[13px] leading-5 text-muted-foreground">{caption}</div> : null}
    </figcaption> : null}
  </figure>;
}
