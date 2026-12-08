"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader({ account }: { account?: { href: string; label: string } }) {
  const signIn = account ?? { href: "/sign-in", label: "Member sign in" };
  const pathname = usePathname();
  // The phone menu remembers the page it was opened on, so it closes itself after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="hidden border-b border-border md:block">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between px-6 text-[13px] text-muted-foreground">
          <p>{site.name}: {site.tagline.toLowerCase()}. {site.promise}.</p>
          <div className="flex items-center gap-5">
            <Link href="/apply" className="font-semibold text-primary hover:underline">
              Applications are open →
            </Link>
            <Link href={signIn.href} className="font-semibold text-foreground hover:underline">
              {signIn.label}
            </Link>
          </div>
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-20">
        <Link href="/" aria-label={`${site.name} home`} className="focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-highlight">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "border-b-2 border-transparent py-1 text-[15px] font-semibold transition-colors hover:border-primary",
                isActive(item.href) && "border-primary text-primary",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/apply" className="bg-primary px-4 py-2.5 text-[15px] font-semibold text-primary-foreground hover:bg-red-deep">
            Apply to join
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-11 items-center gap-2 border-2 border-ink px-3 text-sm font-bold md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <div className="h-[3px] bg-ink" />

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-b-[3px] border-ink bg-background px-4 pb-6 md:hidden">
          <ul>
            {[{ href: "/", label: "Home" }, ...site.nav].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="flex h-14 items-center border-b border-border font-display text-[24px] font-semibold aria-[current=page]:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/apply" className="mt-5 flex h-13 items-center justify-center bg-primary text-base font-semibold text-primary-foreground">
            Apply to join
          </Link>
          <Link href={signIn.href} className="mt-3 flex h-12 items-center justify-center border-2 border-ink text-base font-semibold">
            {signIn.label}
          </Link>
        </nav>
      )}
    </header>
  );
}
