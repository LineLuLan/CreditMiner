import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PageBreadcrumb } from "@/components/layout/Header";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function PageHeader({ title, subtitle, controls, className }: {
  title: string; subtitle?: ReactNode; controls?: ReactNode; className?: string;
}) {
  // Intent: one title and control row replaces desktop chrome without losing mobile navigation.
  // Status: shared screen header; next: retain 12px content gap; blockers: none; confidence: browser gate.
  return <div className={cn("page-header min-w-0 space-y-1 [&+*]:!mt-3", className)}>
    <PageBreadcrumb />
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h1 className="min-w-0 text-2xl font-semibold tracking-tight">{title}</h1>
      <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 md:ml-auto md:justify-end">
        {controls}
        <span className="hidden shrink-0 md:inline-flex"><ThemeToggle /></span>
      </div>
    </div>
    {subtitle ? <div data-page-subtitle className="text-xs leading-5 text-muted-foreground">{subtitle}</div> : null}
  </div>;
}
