"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader({ account }: { account?: { href: string; label: string } }) {
  const signIn = account ?? { href: "/sign-in", label: "Sign in" };
  const pathname = usePathname();
  // The phone menu remembers the page it was opened on, so it closes itself after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <p className="bg-primary px-4 py-2.5 text-center text-[13px] text-white">
        Applications are open for charities, foundations and community groups.{" "}
        <Link href="/apply" className="font-semibold whitespace-nowrap underline underline-offset-4 hover:no-underline">
          Apply in ten minutes →
        </Link>
      </p>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 md:h-[72px]">
          <Link href="/" aria-label={`${site.name} home`} className="rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
            {site.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "border-b border-transparent py-1 text-[15px] font-medium text-foreground/80 transition-colors hover:text-foreground",
                  isActive(item.href) && "border-primary text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <Link href={signIn.href} className="text-[15px] font-medium text-foreground/80 hover:text-foreground">{signIn.label}</Link>
            <Link href="/apply" className={buttonVariants({ size: "sm", className: "h-10 px-5" })}>Apply</Link>
          </div>

          <button
            type="button"
            className="inline-flex h-10 items-center rounded-full border-[1.5px] border-ink/80 px-4 text-[14px] font-semibold md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>

        {open && (
          <nav id="mobile-nav" aria-label="Main" className="border-t border-border bg-background px-4 pb-6 md:hidden">
            <ul>
              {[{ href: "/", label: "Home" }, ...site.nav].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="flex h-14 items-center border-b border-border text-[24px] aria-[current=page]:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/apply" className={buttonVariants({ size: "lg", className: "mt-5 w-full" })}>Apply to join</Link>
            <Link href={signIn.href} className={buttonVariants({ size: "lg", variant: "outline", className: "mt-3 w-full" })}>{signIn.label}</Link>
          </nav>
        )}
      </header>
    </>
  );
}
