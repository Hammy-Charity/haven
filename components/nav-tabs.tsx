"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavTabs({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  // The most specific matching tab is the active one.
  const active = items
    .filter((i) => pathname === i.href || pathname.startsWith(`${i.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav aria-label="Sections" className="flex gap-6 overflow-x-auto border-b border-border lg:flex-col lg:gap-0 lg:overflow-visible lg:border-b-0">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={active === i.href ? "page" : undefined}
          className={cn(
            "-mb-px flex h-12 flex-none items-center border-b-[3px] text-[15px] font-semibold whitespace-nowrap",
            "lg:mb-0 lg:h-11 lg:border-b-0 lg:border-l-[3px] lg:pl-4 lg:hover:bg-secondary",
            active === i.href ? "border-primary text-primary lg:bg-secondary" : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
