"use client";

import { formatDecimal } from "@/lib/format";
import { EDA_FIELD_LABELS, EDA_FIELD_SHORT_LABELS } from "@/lib/constants";

interface Props {
  columns: string[];
  matrix: number[][];
}

/**
 * Compact, theme-aware heatmap for square correlation matrices.
 */
export function HeatmapChart({ columns, matrix }: Props) {
  return (
    <div className="max-w-full overflow-x-auto lg:overflow-x-hidden">
      <table className="w-full min-w-[700px] table-fixed border-separate border-spacing-px p-2 text-xs">
        <colgroup>
          <col className="w-28" />
          {columns.map((column) => (
            <col key={column} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-background" />
            {columns.map((column) => (
              <th
                key={column}
                className="h-28 overflow-visible align-bottom font-normal text-muted-foreground"
              >
                <span
                  className="block origin-bottom-left -rotate-45 whitespace-nowrap pb-1 text-left text-[10px]"
                  title={`${EDA_FIELD_LABELS[column] ?? column} (${column})`}
                >
                  {EDA_FIELD_SHORT_LABELS[column] ?? column}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={columns[i] ?? i}>
              <th
                className="sticky left-0 z-10 bg-background pr-2 text-right text-[10px] font-normal text-muted-foreground"
                title={`${EDA_FIELD_LABELS[columns[i] ?? ""] ?? columns[i]} (${columns[i]})`}
              >
                <span className="block truncate">
                  {EDA_FIELD_SHORT_LABELS[columns[i] ?? ""] ?? columns[i]}
                </span>
              </th>
              {row.map((value, j) => (
                <td key={`${columns[i]}-${columns[j]}`} className="p-0">
                  <div
                    className="flex h-7 w-full items-center justify-center rounded-sm"
                    style={{ backgroundColor: corrColor(value) }}
                    title={`${columns[i]} x ${columns[j]}: r = ${formatDecimal(value, 2)}`}
                    aria-label={`${columns[i]} x ${columns[j]}: r = ${formatDecimal(value, 2)}`}
                  >
                    <span className="rounded-sm bg-card px-0.5 text-center text-[9px] leading-4 text-foreground">
                      {formatDecimal(value, 1)}
                    </span>
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function corrColor(value: number): string {
  const clamped = Math.max(-1, Math.min(1, value));
  // Intent: nonzero marks keep a contrast-safe floor; zero is decorative primary-100.
  // Status: complete; next: none; blockers: none; confidence: high.
  if (clamped === 0) return "hsl(var(--primary-100))";
  const strength = Math.round(Math.abs(clamped) * 100);
  return clamped >= 0
    ? `color-mix(in srgb, hsl(var(--primary-200)), hsl(var(--primary)) ${strength}%)`
    : `color-mix(in srgb, hsl(var(--danger-300)), hsl(var(--danger)) ${strength}%)`;
}
