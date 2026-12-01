"use client";

import { AlertCircle, GitBranch, ListTree, Users } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { Header } from "@/components/layout/Header";
import { SequenceHero } from "@/components/sequences/SequenceHero";
import { PatternBars } from "@/components/sequences/PatternBars";
import { PatternTable } from "@/components/sequences/PatternTable";
import { AllPatterns } from "@/components/sequences/AllPatterns";
import { ItemLegend } from "@/components/sequences/ItemLegend";
import { MethodNotes } from "@/components/sequences/MethodNotes";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSequences } from "@/hooks/useSequences";
import { formatCount } from "@/lib/format";
import { SequenceArtifactSchema } from "@/lib/schemas";
import { selectAllSequencePatterns, selectSequenceStories } from "@/lib/sequence-format";

export default function SequencesPage() {
  const { data, isLoading, error } = useSequences();
  const parsed = SequenceArtifactSchema.safeParse(data);
  const artifact = parsed.success ? parsed.data : null;
  const stories = artifact ? selectSequenceStories(artifact) : null;
  const counts = artifact
    ? [
        { icon: <Users />, label: "Default sequences", value: artifact.groups.default.sequences },
        { icon: <GitBranch />, label: "Default patterns", value: artifact.groups.default.frequentPatterns },
        { icon: <Users />, label: "Non-default sequences", value: artifact.groups.nonDefault.sequences },
        { icon: <ListTree />, label: "Non-default patterns", value: artifact.groups.nonDefault.frequentPatterns },
      ]
    : [];

  return (
    <div className="flex min-w-0 flex-col">
      <Header />
      <main className="min-w-0 flex-1 space-y-5 p-4 pt-3 sm:p-5 sm:pt-4">
        <PageHeader title="Sequences" />
        {isLoading ? (
          <>
            <Skeleton className="h-40" />
            <Skeleton className="h-[480px]" />
          </>
        ) : error ? (
          <Card className="border border-dashed border-danger/50">
            <CardContent className="flex items-start gap-3 p-5 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {(error as { message?: string })?.message ?? "Failed to load sequences"}
            </CardContent>
          </Card>
        ) : artifact ? (
          <>
            <SequenceHero pattern={stories?.defaultStories[0]} />
            <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {counts.map(({ label, value, icon }) => <KpiCard key={label} icon={icon} label={label} value={formatCount(value)} />)}
            </div>
            <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <div className="min-w-0 space-y-4">
                <PatternBars patterns={stories?.defaultStories ?? []} />
                <AllPatterns patterns={selectAllSequencePatterns(artifact)} />
                <ItemLegend mapping={artifact.itemMapping} />
              </div>
              <PatternTable patterns={stories?.nonDefaultStories ?? []} />
            </div>
            <MethodNotes artifact={artifact} />
          </>
        ) : (
          <Card>
            <CardContent className="p-5 text-sm text-muted-foreground">
              The sequence-mining artifact is unavailable or invalid.
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
