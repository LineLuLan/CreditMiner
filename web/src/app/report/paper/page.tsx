"use client";

import { AlertCircle, Printer } from "lucide-react";

import { Header } from "@/components/layout/Header";
import { PageHeader } from "@/components/ui/page-header";
import { PaperReportDocument } from "@/components/report/paper/PaperReportDocument";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMiningReport } from "@/hooks/useMiningReport";

export default function PaperReportPage() {
  const { data, isLoading, error } = useMiningReport();
  return (
    <div className="report-shell paper-report-shell flex min-w-0 flex-col">
      <Header />
      <main className="min-w-0 flex-1 p-4 pt-3 sm:p-5 sm:pt-4">
        <PageHeader title="Detailed report" className="report-action mx-auto max-w-[190mm]" controls={
          <Button type="button" variant="outline" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print or save PDF
          </Button>
        } />
        {isLoading ? (
          <div className="mx-auto max-w-[190mm] space-y-4">
            <Skeleton className="h-96" />
            <Skeleton className="h-[600px]" />
          </div>
        ) : error ? (
          <Card className="mx-auto max-w-[190mm] border border-dashed border-danger/50">
            <CardContent className="flex items-start gap-3 p-5 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4" />
              {(error as { message?: string })?.message ?? "Failed to load report"}
            </CardContent>
          </Card>
        ) : data ? (
          <PaperReportDocument report={data} />
        ) : null}
      </main>
    </div>
  );
}
