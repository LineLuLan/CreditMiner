"use client";

import type { EdaDefaultGroup, InsightVisual, MiningReport, Rule } from "@/types/api.types";
import { BaselineResults, ClassificationSection, ImplementationProcess } from "./ClassificationSection";
import { AlgorithmCards } from "./AlgorithmCards";
import { ClusteringSection } from "./ClusteringSection";
import { ConclusionsSection } from "./ConclusionsSection";
import { DataPreparationSection, DataUnderstandingSection } from "./DataSections";
import { EvaluationSection } from "./EvaluationSection";
import { TeamTable } from "./TeamTable";
import { ExecutiveSummary } from "./ExecutiveSummary";
import { IntroductionSection } from "./IntroductionSection";
import { Appendices, InsightsSection, LimitationsSection } from "./InsightsAndAppendices";
import { CaptionRegistry, ReportSection, usePrintExpandedDetails } from "./ReportPrimitives";
import { ReportToc } from "./ReportToc";
import { ReferencesSection } from "./ReferencesSection";
import { AnomalySection, RulesSection } from "./RulesAndAnomalySections";
import { RunCommandsAppendix } from "./RunCommandsAppendix";
import { SequenceSection } from "./SequenceSection";

export function MiningReportDocument({
  report,
  defaultRules,
  nonDefaultRules,
  defaultBy,
  defaultDimension,
  insightVisuals,
}: {
  report: MiningReport;
  defaultRules?: Rule[];
  nonDefaultRules?: Rule[];
  defaultBy?: EdaDefaultGroup[];
  defaultDimension: string;
  insightVisuals?: InsightVisual[];
}) {
  usePrintExpandedDetails();
  return (
    <CaptionRegistry>
      <div className="grid min-w-0 gap-4 xl:grid-cols-[220px_minmax(0,1fr)]">
        <ReportToc />
        <main className="report-document min-w-0 space-y-5">
          <IntroductionSection report={report}>
            <TeamTable />
            <ExecutiveSummary report={report} />
          </IntroductionSection>
          <ReportSection id="section-2" title="2 Data Pre-Processing">
            <DataUnderstandingSection report={report} defaultBy={defaultBy} defaultDimension={defaultDimension} />
            <DataPreparationSection report={report} />
          </ReportSection>
          <ReportSection id="section-3" title="3 Classification/Prediction Algorithm">
            <AlgorithmCards report={report} />
            <ReportSection level={3} id="section-3-2" title="3.2 Implementation Process">
              <ImplementationProcess parametersHref="#appendix-b">
                The pipeline writes the prepared train and test data as ARFF and reads them with Weka 3.8.6 through Java [3, 4].
              </ImplementationProcess>
            </ReportSection>
            <ReportSection level={3} id="section-3-3" title="3.3 Results">
              <BaselineResults report={report} tableId="baseline-results" />
            </ReportSection>
          </ReportSection>
          <ReportSection
            id="section-4"
            title="4 Improvement of Results"
            takeaway="Classification, personas, rules, anomalies, and sequences show different parts of default risk."
          >
            <ClassificationSection report={report} />
            <ClusteringSection report={report} />
            <ReportSection level={3} id="section-4-4" title="4.4 Association rules and anomalies">
              <RulesSection
                report={report}
                defaultRules={defaultRules}
                nonDefaultRules={nonDefaultRules}
              />
              <AnomalySection report={report} />
            </ReportSection>
            <SequenceSection value={report.sequences} />
          </ReportSection>
          <EvaluationSection report={report} compactRuntime>
            <InsightsSection report={report} visuals={insightVisuals} />
            <LimitationsSection report={report} />
          </EvaluationSection>
          <ConclusionsSection report={report} />
          <ReferencesSection />
          <Appendices report={report} />
          <RunCommandsAppendix id="appendix-d" title="Appendix D Run commands" collapsed />
        </main>
      </div>
    </CaptionRegistry>
  );
}
