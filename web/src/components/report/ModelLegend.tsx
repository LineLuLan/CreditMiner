import { modelColor, modelPoint, variantStroke } from "@/lib/chart-theme";
import { modelLabel } from "./model-labels";

/** Text stays foreground-coloured; the adjacent mark encodes algorithm and variant. */
export function ModelLegend({ models, points = false }: { models: { algo?: string; variant?: string }[]; points?: boolean }) {
  return <ul aria-label="Model legend" className="flex min-w-0 flex-wrap justify-center gap-x-4 gap-y-1 pt-3 text-xs text-foreground">
    {models.map(({ algo, variant }) => <li key={`${algo}-${variant}`} className="flex min-w-0 items-center gap-1.5">
      <svg aria-hidden="true" width="24" height={points ? 16 : 8} className="shrink-0">{points
        ? modelPoint({ cx: 12, cy: 8, size: Math.PI * 9, payload: { algo, variant } })
        : <line x1="0" x2="24" y1="4" y2="4" stroke={modelColor(algo)} strokeDasharray={variantStroke(variant)} strokeWidth="3" />}</svg>
      <span>{modelLabel(algo, variant)}</span>
    </li>)}
  </ul>;
}
