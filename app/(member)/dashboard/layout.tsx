import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { requireMember } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { siteHost, siteUrl } from "@/lib/domains";
import { getOrg } from "@/lib/store";

export const metadata = { title: "Dashboard", robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const me = await requireMember();
  const org = await getOrg(me.orgSlug);
  if (!org) notFound();
  return (
    <AppShell
      label="Member dashboard"
      title={org.name}
      demo={isDemo}
      meta={<>Signed in as {me.email} · Verified member</>}
      actions={
        <a href={siteUrl(org)} className="hidden font-semibold underline decoration-primary decoration-2 underline-offset-4 sm:inline">
          {siteHost(org)} ↗
        </a>
      }
      nav={[
        { href: "/dashboard", label: "Overview" },
        { href: "/dashboard/donations", label: "Donations" },
        { href: "/dashboard/visitors", label: "Visitors" },
        { href: "/dashboard/updates", label: "Updates" },
        { href: "/dashboard/settings", label: "Site settings" },
        { href: "/dashboard/downloads", label: "Downloads" },
      ]}
    >
      {children}
    </AppShell>
  );
}
