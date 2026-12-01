"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CHART_AXIS_TICK, CHART_GRID_PROPS, HORIZONTAL_BAR_RADIUS, highlightTint, valueLabelContent,
  CHART_SEMANTIC,
  CHART_TOOLTIP_PROPS,
} from "@/components/charts/chart-theme";
import { CardContent } from "@/components/ui/card";
import { formatInt } from "@/lib/utils";
import { featureLabel } from "@/lib/constants";
import { ReportFigure } from "./ReportPrimitives";

interface OutlierCounts {
  zscoreCount?: number;
  iqrCount?: number;
  combinedCount?: number;
}

export function DataPreparationCharts({
  rewrites,
  outliers,
}: {
  rewrites: Array<[string, number]>;
  outliers: Array<[string, OutlierCounts]>;
}) {
  const rewriteData = rewrites.map(([name, value]) => ({ name: shortName(name), value }));
  const outlierData = outliers.map(([name, value]) => ({
    name: shortName(name),
    combined: value.combinedCount ?? 0,
    zscore: value.zscoreCount ?? 0,
    iqr: value.iqrCount ?? 0,
  }));

  return (
    <div className="report-chart-grid grid gap-4 lg:grid-cols-2">
      <ReportFigure
        id="unknown-rewrites-chart"
        caption="Unknown categorical values rewritten during preparation."
      >
        <CompactBarChart
          data={rewriteData}
          ariaLabel="Unknown values rewritten by column"
          dataKey="value"
          color={CHART_SEMANTIC.primary}
        />
      </ReportFigure>
      <ReportFigure id="outlier-counts-chart" caption="Combined outlier flags by numeric column.">
        <CompactBarChart
          data={outlierData}
          ariaLabel="Combined outlier flags by column"
          dataKey="combined"
          color={CHART_SEMANTIC.neutral}
        />
      </ReportFigure>
    </div>
  );
}

function CompactBarChart({
  data,
  ariaLabel,
  dataKey,
  color,
}: {
  data: Array<Record<string, string | number>>;
  ariaLabel: string;
  dataKey: string;
  color: string;
}) {
  // Preserve every category in screen and print layouts, including the 25-bar outlier chart.
  const maxValue = Math.max(0, ...data.map((row) => Number(row[dataKey])));
  const chartHeight = Math.max(256, data.length * 24);
  return (
    <div className="break-inside-avoid">
      <CardContent className="p-3">
        <div className="w-full" style={{ height: chartHeight }} role="img" aria-label={ariaLabel}>
          <ResponsiveContainer width="100%" height="100%" minHeight={chartHeight}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 24, right: 64, bottom: 8, left: 8 }}
            >
              <CartesianGrid {...CHART_GRID_PROPS} />
              <XAxis type="number" tick={CHART_AXIS_TICK} tickFormatter={formatInt} />
              <YAxis
                type="category"
                dataKey="name"
                width={190}
                interval={0}
                tick={{ ...CHART_AXIS_TICK, fontSize: 9 }}
              />
              <Tooltip {...CHART_TOOLTIP_PROPS} formatter={(value: number) => formatInt(value)} />
              <Bar
                dataKey={dataKey}
                name="Rows"
                fill={color}
                radius={HORIZONTAL_BAR_RADIUS}
                isAnimationActive={false}
              >
                {data.map((row, index) => <Cell key={index} fill={color === CHART_SEMANTIC.primary && Number(row[dataKey]) === maxValue ? highlightTint(color) : color} />)}
                {data.length <= 12 ? <LabelList
                  dataKey={dataKey}
                  content={valueLabelContent({ horizontal: true, formatter: formatInt })}
                /> : null}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </div>
  );
}

function shortName(value: string): string {
  return featureLabel(value);
}
