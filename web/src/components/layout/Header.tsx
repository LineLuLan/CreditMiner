"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { MobileNav } from "@/components/layout/MobileNav";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function PageBreadcrumb() {
  const pathname = usePathname();
  if (pathname !== "/report/paper" && pathname !== "/mining-report") return null;
  return <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs leading-4 text-muted-foreground">
    <Link href="/" className="hover:text-foreground">Overview</Link>
    {pathname === "/report/paper" ? <><ChevronRight className="size-3" aria-hidden="true" /><Link href="/mining-report" className="hover:text-foreground">Data mining report</Link></> : null}
  </nav>;
}

export function Header() {
  return <header className="sticky top-0 z-20 flex h-12 items-center justify-between gap-2 bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
    <MobileNav />
    <ThemeToggle />
  </header>;
}
