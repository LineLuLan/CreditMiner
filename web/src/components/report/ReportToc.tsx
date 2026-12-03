"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const WEB_SECTIONS = [
  ["section-1", "1 Introduction"],
  ["section-1-1", "1.1 Summary of results"],
  ["section-2", "2 Data Pre-Processing"],
  ["section-2-1", "2.1 Raw Data Overview"],
  ["section-2-2", "2.2 Data Cleaning Process"],
  ["section-2-3", "2.3 Data Transformation"],
  ["section-2-4", "2.4 Output: Final Cleaned Dataset"],
  ["section-3", "3 Classification/Prediction Algorithm"],
  ["section-3-1", "3.1 Model Selection"],
  ["section-3-2", "3.2 Implementation Process"],
  ["section-3-3", "3.3 Results"],
  ["section-4", "4 Improvement of Results"],
  ["section-4-1", "4.1 Methodology"],
  ["section-4-2", "4.2 Comparison of Results"],
  ["section-4-3", "4.3 Personas (K-means)"],
  ["section-4-4", "4.4 Association rules and anomalies"],
  ["section-4-5", "4.5 Sequence mining"],
  ["section-5", "5 Model Evaluation"],
  ["section-5-1", "5.1 Performance Metrics"],
  ["section-5-2", "5.2 Analysis of Results"],
  ["section-6", "6 Conclusions"],
  ["references", "7 References"],
  ["appendix-a", "Appendix A Model comparison"],
  ["appendix-b", "Appendix B Parameters"],
  ["appendix-c", "Appendix C Evidence notes"],
  ["appendix-d", "Appendix D Run commands"],
] as const;

export function ReportToc() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>(WEB_SECTIONS[0][0]);

  useEffect(() => {
    const sections = WEB_SECTIONS.flatMap(([id]) => {
      const element = document.getElementById(id);
      return element ? [element] : [];
    });
    let frame = 0;

    // Intent: retain the current heading through long sections and open details.
    // Status: complete; next: none; blockers: none; confidence: high.
    const updateActiveSection = () => {
      frame = 0;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > 96) break;
        current = section;
      }
      if (current) setActiveId(current.id);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection);
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    document.addEventListener("toggle", scheduleUpdate, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      document.removeEventListener("toggle", scheduleUpdate, true);
    };
  }, []);

  return (
    <aside className="min-w-0 self-start rounded-lg bg-card p-4 text-card-foreground shadow-card print:hidden xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto">
      <p className="mb-2 hidden text-xs font-semibold uppercase tracking-wider text-muted-foreground xl:block">Contents</p>
      <button type="button" className="text-sm font-semibold xl:hidden" aria-controls="web-report-contents"
        aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
        Report contents
      </button>
      <nav id="web-report-contents" aria-label="Report contents"
        className={cn("report-toc space-y-1 text-sm xl:block", !mobileOpen && "hidden")}>
        {WEB_SECTIONS.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={activeId === id ? "location" : undefined}
            className={cn(
              "block break-words rounded-md px-2 py-1.5 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              /^\d\.\d/.test(label) && "pl-5 text-xs",
              activeId === id
                ? "bg-muted font-semibold text-foreground"
                : "text-muted-foreground",
            )}
          >
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
