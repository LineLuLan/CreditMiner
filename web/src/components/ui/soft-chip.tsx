import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const softChipVariants = cva("inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium leading-4", {
  variants: { tone: {
    primary: "bg-primary/10 text-foreground",
    danger: "bg-danger/10 text-foreground",
    warning: "bg-warning/15 text-foreground",
    neutral: "bg-muted text-muted-foreground",
    success: "bg-success/10 text-foreground",
  } },
  defaultVariants: { tone: "neutral" },
});

export interface SoftChipProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof softChipVariants> {}
export function SoftChip({ tone, className, ...props }: SoftChipProps) {
  return <span className={cn(softChipVariants({ tone }), className)} {...props} />;
}
