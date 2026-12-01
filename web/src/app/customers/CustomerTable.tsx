"use client";

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { SoftChip } from "@/components/ui/soft-chip";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDecimal, formatInt, formatRatio } from "@/lib/format";
import { EDUCATION_LABELS, featureLabel } from "@/lib/constants";
import { personaIdentityColor } from "@/lib/chart-theme";
import { riskTone } from "@/lib/risk-direction";
import { personaMultiplier } from "@/components/clusters/clusters-view";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Anomaly, Cluster, CustomerSummary } from "@/types/api.types";

export function CustomerTable({
  errorMessage,
  isLoading,
  size,
  items,
  onSelect,
  clusters,
  anomalies,
  baselineRate,
  meanPayRatio,
  toolbar,
  footer,
}: {
  errorMessage?: string;
  isLoading: boolean;
  size: number;
  items?: CustomerSummary[];
  clusters?: Cluster[];
  anomalies?: Anomaly[];
  baselineRate?: number;
  meanPayRatio?: number | null;
  toolbar?: ReactNode;
  footer?: ReactNode;
  onSelect: (customerId: number) => void;
}) {
  const anomalyByClient = new Map(anomalies?.map((anomaly) => [anomaly.clientId, anomaly]));
  const showFlags = items?.some((customer) => customer.isOutlier || customer.isAnomaly || anomalyByClient.has(customer.clientId)) ?? false;
  const clusterById = new Map(clusters?.map((cluster) => [cluster.clusterId, cluster]));

  return (
    <TooltipProvider delayDuration={200}>
      <Card className="min-w-0 xl:flex xl:flex-1 xl:flex-col">
        {toolbar}
        <CardContent className="p-0 xl:flex xl:min-h-0 xl:flex-1 xl:flex-col">
          {errorMessage ? (
            <p className="p-5 text-sm text-danger">{errorMessage}</p>
          ) : (
            <div className="overflow-x-auto xl:flex-1 xl:[&>div]:h-full">
              {/* Intent: keep all 20 rows readable within the desktop viewport.
                  Status: compact geometry; next: retain sample-backed browser checks.
                  Blockers: none. Confidence: measured row/header/footer bounds. */}
              <Table className="text-[13px] leading-5 xl:h-full xl:table-fixed [&_td]:px-3 [&_td]:py-2 [&_td>span]:align-middle [&_td>button]:align-middle [&_th]:h-8 [&_th]:px-3 xl:[&_td]:whitespace-nowrap xl:[&_th]:whitespace-nowrap">
                <TableHeader>
                  <TableRow>
                    <TableHead className="table-head xl:w-24">Client ID</TableHead>
                    <TableHead className="table-head xl:w-24">Default</TableHead>
                    <TableHead className="table-head text-right xl:w-16">{featureLabel("AGE")}</TableHead>
                    <TableHead className="table-head hidden sm:table-cell xl:w-20">Sex</TableHead>
                    <TableHead className="table-head hidden md:table-cell xl:w-32">Education</TableHead>
                    <TableHead className="table-head hidden sm:table-cell xl:w-24">Risk tier</TableHead>
                    <TableHead className="table-head text-right xl:w-40">{featureLabel("PAY_RATIO")}</TableHead>
                    <TableHead className="table-head hidden md:table-cell">Persona</TableHead>
                    {showFlags ? <TableHead className="table-head xl:w-24">Flags</TableHead> : null}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading
                    ? Array.from({ length: size }).map((_, index) => (
                        <TableRow key={index}>
                          <TableCell colSpan={showFlags ? 9 : 8}>
                            <Skeleton className="h-6" />
                          </TableCell>
                        </TableRow>
                      ))
                    : items?.map((customer) => (
                        <CustomerRow
                          key={customer.clientId}
                          customer={customer}
                          anomaly={anomalyByClient.get(customer.clientId)}
                          cluster={
                            customer.clusterId == null
                              ? undefined
                              : clusterById.get(customer.clusterId)
                          }
                          showFlags={showFlags}
                          baselineRate={baselineRate}
                          meanPayRatio={meanPayRatio}
                          onClick={() => onSelect(customer.clientId)}
                        />
                      ))}
                  {!isLoading && items && items.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={showFlags ? 9 : 8}
                        className="py-8 text-center text-sm text-muted-foreground"
                      >
                        No clients match the selected filters.
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        {footer}
      </Card>
    </TooltipProvider>
  );
}

function CustomerRow({
  customer,
  anomaly,
  showFlags,
  cluster,
  baselineRate,
  meanPayRatio,
  onClick,
}: {
  customer: CustomerSummary;
  anomaly?: Anomaly;
  showFlags: boolean;
  cluster?: Cluster;
  baselineRate?: number;
  meanPayRatio?: number | null;
  onClick: () => void;
}) {
  return (
    <TableRow className="h-10 cursor-pointer" onClick={onClick}>
      <TableCell>{formatInt(customer.clientId)}</TableCell>
      <TableCell>
        <SoftChip className="py-0.5" tone={customer.defaultFlag === "Yes" ? "danger" : "neutral"}>
          {customer.defaultFlag}
        </SoftChip>
      </TableCell>
      <TableCell className="text-right tabular-nums">{formatInt(customer.age)}</TableCell>
      <TableCell className="hidden sm:table-cell">{customer.sex}</TableCell>
      <TableCell className="hidden md:table-cell xl:truncate" title={customer.education ? EDUCATION_LABELS[customer.education] ?? customer.education : "n/a"}>{customer.education ? EDUCATION_LABELS[customer.education] ?? customer.education : "n/a"}</TableCell>
      <TableCell className="hidden sm:table-cell"><SoftChip className="py-0.5" tone={customer.riskTier === "High" ? "danger" : customer.riskTier === "Medium" ? "warning" : "neutral"}>{customer.riskTier}</SoftChip></TableCell>
      <TableCell className="text-right tabular-nums">
        <PaymentRatio value={customer.payRatio} mean={meanPayRatio} />
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {cluster ? (
          <span className="flex min-w-0 items-center gap-2" title={cluster.displayName ?? cluster.personaName}>
            <span
              aria-hidden
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: personaIdentityColor(cluster.displayName ?? cluster.personaName, personaMultiplier(cluster, baselineRate)) }}
            />
            <span className="xl:truncate">{cluster.displayName ?? cluster.personaName}</span>
          </span>
        ) : (
          "n/a"
        )}
      </TableCell>
      {showFlags ? <TableCell>
        {anomaly ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Outlier, score ${formatDecimal(anomaly.score, 4)}`}
                onClick={(event) => event.stopPropagation()}
              >
                <SoftChip className="py-0.5" tone="danger">Outlier</SoftChip>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Score: {formatDecimal(anomaly.score, 4)}</p>
              <p>{anomaly.reason}</p>
            </TooltipContent>
          </Tooltip>
        ) : customer.isAnomaly || customer.isOutlier ? (
          <SoftChip className="py-0.5" tone="danger">{customer.isAnomaly ? "anomaly" : "Outlier"}</SoftChip>
        ) : null}
      </TableCell> : null}
    </TableRow>
  );
}

/**
 * Intent: show the observed ratio relative to the portfolio, without inventing a mean.
 * Status: complete; next: retain missing-evidence behavior. Blockers: none.
 * Confidence: above, below, equal and missing means covered by rendering tests.
 */
function PaymentRatio({ value, mean }: { value: number | null; mean?: number | null }) {
  const comparable = mean != null && value != null && Number.isFinite(mean) && Number.isFinite(value);
  const direction = comparable ? Math.sign(value - mean) : null;
  const Arrow = direction === 1 ? ArrowUpRight : direction === -1 ? ArrowDownRight : ArrowRight;
  const comparison = direction === 1 ? "Above" : direction === -1 ? "Below" : "At";
  return <span className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
    {direction !== null ? <span title={`${comparison} portfolio mean (${formatRatio(mean)})`}>
      <Arrow className={`h-4 w-4 ${riskTone("paymentRatio", direction) === "danger" ? "text-danger" : "text-muted-foreground"}`} aria-label={`${comparison} portfolio mean`} />
    </span> : null}
    {formatRatio(value)}
  </span>;
}
