"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { SoftChip } from "@/components/ui/soft-chip";
import { Button } from "@/components/ui/button";
import { cn, formatInt, formatPct } from "@/lib/utils";
import type { EvaluationVariant, MiningReport } from "@/types/api.types";
import { ModelComparisonChart } from "./ModelComparisonChart";
import { ReportSection, ReportTable, Takeaway } from "./ReportPrimitives";
import { findBestVariant } from "./ExecutiveSummary";
import { modelColor } from "@/lib/chart-theme";
import { modelLabel } from "./model-labels";

type MetricKey =
  | "model"
  | "predictMicrosPerRecord"
  | "cvAccuracy"
  | "cvPrecision"
  | "cvRecall"
  | "cvF1"
  | "cvRocAuc"
  | "cvPrAuc"
  | "testAccuracy"
  | "testPrecision"
  | "testRecall"
  | "testF1"
  | "testRocAuc"
  | "testPrAuc";

export interface ComparisonRow {
  model: string;
  variant: string;
  predictMicrosPerRecord?: number | null;
  cvAccuracy?: number | null;
  cvPrecision?: number | null;
  cvRecall?: number | null;
  cvF1?: number | null;
  cvRocAuc?: number | null;
  cvPrAuc?: number | null;
  testAccuracy?: number | null;
  testPrecision?: number | null;
  testRecall?: number | null;
  testF1?: number | null;
  testRocAuc?: number | null;
  testPrAuc?: number | null;
}

const COLUMNS: Array<{ key: MetricKey; label: string }> = [
  { key: "model", label: "Model" },
  { key: "cvF1", label: "CV F1" },
  { key: "cvRocAuc", label: "CV ROC" },
  { key: "cvPrAuc", label: "CV PR" },
  { key: "cvAccuracy", label: "CV Acc." },
  { key: "cvPrecision", label: "CV Prec." },
  { key: "cvRecall", label: "CV Recall" },
  { key: "testF1", label: "Test F1" },
  { key: "testRocAuc", label: "Test ROC" },
  { key: "testPrAuc", label: "Test PR" },
  { key: "testAccuracy", label: "Test Acc." },
  { key: "testPrecision", label: "Test Prec." },
  { key: "testRecall", label: "Test Recall" },
  { key: "predictMicrosPerRecord", label: "Predict (us/row)" },
];

export function ClassificationSection({ report }: { report: MiningReport }) {
  const variants = report.classification.evaluation?.variants ?? [];
  const best = findBestVariant(report);
  const rows = comparisonRows(report);
  // Prefer the selected cost variant, then CV F1 and ROC AUC; missing costs stay neutral.
  const costVariants = variants.filter((variant) => variant.variant === "cost").sort((a, b) => {
    if (a === best) return -1;
    if (b === best) return 1;
    return ((b.cv?.f1Default ?? -Infinity) - (a.cv?.f1Default ?? -Infinity))
      || ((b.cv?.rocAuc ?? -Infinity) - (a.cv?.rocAuc ?? -Infinity));
  });
  const costSummary = costVariants.find((variant) => variant.hyperparameters?.summary)?.hyperparameters?.summary;
  const costOptions = costVariants.find((variant) => variant.hyperparameters?.options)?.hyperparameters?.options;
  const costSentence = costSummary
    ? `Cost-sensitive learning: ${costSummary}`
    : costOptions
      ? `Cost-sensitive learning uses the cost matrix ${costOptions}.`
      : "Cost-sensitive learning uses the cost matrix recorded in each variant's hyperparameters.";

  return (
    <>
      <ReportSection level={3} id="section-4-1" title="4.1 Methodology">
        <p className="text-sm leading-6 text-muted-foreground">SMOTE adds minority-class training examples [7]. {costSentence}</p>
        <p className="text-sm leading-6 text-muted-foreground">K-means personas [11], Apriori rules [8], anomaly checks, and GSP sequences [9, 12] add descriptive evidence.</p>
      </ReportSection>
      <ReportSection level={3} id="section-4-2" title="4.2 Comparison of Results">
        <Takeaway>
          <span aria-hidden="true" className="mr-1.5 inline-block size-2.5 rounded-full" style={{ backgroundColor: modelColor(best?.algo ?? report.classification.bestModel) }} />
          {modelLabel(best?.algo ?? report.classification.bestModel, best?.variant ?? report.classification.bestVariant)} is the selected model. Section 5 explains the evaluation rule.
        </Takeaway>
        <ModelComparisonChart rows={rows} best={best} />
        <a href="#appendix-a" className="inline-block text-sm font-medium text-primary underline underline-offset-2">See Appendix A</a>
      </ReportSection>
    </>
  );
}

export function ImplementationProcess({ children, parametersHref }: {
  children: React.ReactNode;
  parametersHref: string;
}) {
  return (
    <div className="space-y-3 text-sm leading-6 text-muted-foreground">
      <p>{children}</p>
      <p>The classifier factory selects each model by algorithm, variant, and seed. J48 receives an option string, and the other classifiers use setters or Weka defaults (see <a className="text-primary underline" href={parametersHref}>Appendix B</a> for the recorded options).</p>
      <pre className="max-w-full overflow-x-auto rounded-control bg-muted/40 p-3 text-xs"><code>{`Instances train = DataSource.read(trainPath);\nClassifier model = new RandomForest();\nmodel.buildClassifier(train);`}</code></pre>
      <p>Implementation challenges included class imbalance, keeping supervised filters inside cross-validation, and loading the generalizedSequentialPatterns package for GSP.</p>
    </div>
  );
}

export function BaselineResults({ report, tableId }: { report: MiningReport; tableId: string }) {
  const baselines = report.classification.evaluation?.variants?.filter((row) => row.variant === "baseline") ?? [];
  const headings = ["Model", "Test accuracy", "Test precision", "Test recall", "Test F1", "Build (ms)", "Predict (ms)"];
  return (
    <ReportTable id={tableId} caption="Initial results of the baseline classifiers">
      <table className="w-full text-xs">
        <thead><tr className="border-b bg-muted/30">
          {headings.map((heading) => <th key={heading} className="table-head p-2 text-right first:text-left">{heading}</th>)}
        </tr></thead>
        <tbody>
          {baselines.map((row) => (
            <tr key={row.algo} className="border-b last:border-0">
              <td className="p-2 font-medium">{modelLabel(row.algo, row.variant)}</td>
              {[row.test?.accuracy, row.test?.precisionDefault, row.test?.recallDefault, row.test?.f1Default].map((metric, index) => (
                <td key={headings[index + 1]} className="p-2 text-right tabular-nums">{formatPct(metric, 1)}</td>
              ))}
              <td className="p-2 text-right tabular-nums">{formatInt(row.buildTimeMs ?? row.trainTimeMs)}</td>
              <td className="p-2 text-right tabular-nums">{formatInt(row.testPredictTimeMs)}</td>
            </tr>
          ))}
          {!baselines.length && <tr><td colSpan={headings.length} className="p-2">No baseline results reported.</td></tr>}
        </tbody>
      </table>
    </ReportTable>
  );
}

export function ModelComparisonTable({
  rows,
  best,
  sortable = false,
  appendix = false,
  tableId = "appendix-models",
  splitMetrics = false,
}: {
  rows: ComparisonRow[];
  best?: EvaluationVariant;
  sortable?: boolean;
  appendix?: boolean;
  tableId?: string;
  splitMetrics?: boolean;
}) {
  const [sortKey, setSortKey] = useState<MetricKey>("testF1");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const sorted = useMemo(() => {
    if (!sortable) return rows;
    return rows.slice().sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const result =
        typeof av === "string" || typeof bv === "string"
          ? String(av ?? "").localeCompare(String(bv ?? ""))
          : (av ?? -1) - (bv ?? -1);
      return direction === "asc" ? result : -result;
    });
  }, [rows, sortable, sortKey, direction]);

  function chooseSort(key: MetricKey) {
    if (!sortable) return;
    if (key === sortKey) setDirection((current) => (current === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setDirection(key === "model" ? "asc" : "desc");
    }
  }

  const renderTable = (columns: typeof COLUMNS) => (
    <table className={cn("w-full text-[11px]", splitMetrics ? "table-fixed" : "min-w-[680px]")}>
      <thead>
        <tr className="border-b bg-muted/30">
          {columns.map((column) => (
            <th key={column.key} aria-sort={sortable && sortKey === column.key ? (direction === "asc" ? "ascending" : "descending") : undefined} className={cn("table-head p-2 text-left font-medium", splitMetrics ? column.key === "model" && "w-[28%]" : "align-bottom")}>
              {sortable ? (
                <>
                  <span className="hidden print:inline">{column.label}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="table-head h-auto whitespace-nowrap px-0 text-left text-[11px] leading-tight"
                    onClick={() => chooseSort(column.key)}
                  >
                    {column.label}
                    <ArrowUpDown className="h-3 w-3 shrink-0" />
                  </Button>
                </>
              ) : (
                column.label
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row) => {
          const isBest = row.model === best?.algo && row.variant === best?.variant;
          return (
            <tr
              key={`${row.model}-${row.variant}`}
              className={cn("border-b last:border-0", isBest && "bg-primary/10 font-bold")}
            >
              {columns.map((column) => {
                const value = column.key === "model" ? modelLabel(row.model, row.variant === "COST_SENSITIVE" ? "cost" : row.variant) : row[column.key];
                return (
                  <td
                    key={column.key}
                    className={cn(
                      "p-2",
                      column.key === "model" && !isBest && "font-semibold",
                      typeof value === "number" && "text-right tabular-nums",
                    )}
                  >
                    <span className="break-words" title={String(value ?? "n/a")}>
                      {column.key === "model" ? <span aria-hidden="true" className="mr-1.5 inline-block size-2 rounded-full" style={{ backgroundColor: modelColor(row.model) }} /> : null}
                      {typeof value === "number" && column.key !== "predictMicrosPerRecord" ? formatPct(value) : (value ?? "n/a")}
                    </span>
                    {isBest && column.key === "model" ? (
                      <SoftChip tone="primary" className="ml-2">
                        <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: modelColor(row.model) }} />
                        best
                      </SoftChip>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
  const table = splitMetrics ? <div className="space-y-4">
    <div><h4 className="px-2 pt-2 text-sm font-semibold">Cross-validation</h4>{renderTable(COLUMNS.filter((column) => column.key === "model" || column.key.startsWith("cv")))}</div>
    <div><h4 className="px-2 text-sm font-semibold">Holdout</h4>{renderTable(COLUMNS.filter((column) => column.key === "model" || column.key.startsWith("test")))}</div>
    <p className="px-2 pb-2 text-xs text-muted-foreground">CV = cross-validation; ROC = area under the receiver operating characteristic curve; PR = area under the precision-recall curve; Acc. = accuracy; Prec. = precision. All metrics are percentages.</p>
  </div> : renderTable(COLUMNS);

  return appendix ? (
    <ReportTable id={tableId} caption="Complete model comparison." allowPageBreak>
      {table}
    </ReportTable>
  ) : (
    <div className="overflow-x-auto">{table}</div>
  );
}

export function comparisonRows(report: MiningReport): ComparisonRow[] {
  const variants = report.classification.evaluation?.variants;
  if (variants) {
    return variants.map((row) => ({
      model: row.algo ?? "",
      variant: row.variant ?? "",
      predictMicrosPerRecord: row.predictMicrosPerRecord,
      cvAccuracy: row.cv?.accuracy,
      cvPrecision: row.cv?.precisionDefault,
      cvRecall: row.cv?.recallDefault,
      cvF1: row.cv?.f1Default,
      cvRocAuc: row.cv?.rocAuc,
      cvPrAuc: row.cv?.prAuc,
      testAccuracy: row.test?.accuracy,
      testPrecision: row.test?.precisionDefault,
      testRecall: row.test?.recallDefault,
      testF1: row.test?.f1Default,
      testRocAuc: row.test?.rocAuc,
      testPrAuc: row.test?.prAuc,
    }));
  }
  // Older reports only carry the modelMetrics summary.
  return report.classification.modelMetrics;
}
