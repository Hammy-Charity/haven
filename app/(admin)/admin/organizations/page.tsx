import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { Panel } from "@/components/app-shell";
import { StatusForm } from "@/components/admin-forms";
import { siteHost, siteUrl } from "@/lib/domains";
import { listOrgs } from "@/lib/store";
import { formatDate } from "@/lib/utils";

const label: Record<string, string> = { onboarding: "Setting up", live: "Live", paused: "Paused" };

export default async function OrgsPage() {
  const me = await requirePermission("viewOrgData");
  const orgs = await listOrgs();
  return (
    <Panel title={`Member organizations (${orgs.length})`}>
      <ul>
        {orgs.map((o) => (
          <li key={o.slug} className="grid gap-2 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6">
            <div>
              <Link href={`/admin/organizations/${o.slug}`} className="font-display text-[22px] font-semibold hover:underline">{o.name}</Link>
              <p className="text-[14px] text-muted-foreground">
                {o.city}, {o.country} · Verified {formatDate(o.verifiedOn)} ·{" "}
                <a href={siteUrl(o)} className="underline decoration-primary underline-offset-2">{siteHost(o)}</a>
                {o.customDomain?.status === "pending" && <span className="ml-2 bg-highlight px-1.5 text-highlight-foreground">domain pending</span>}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`px-2 py-0.5 text-[12px] font-bold uppercase ${o.status === "live" ? "border-[1.5px] border-success text-success" : "bg-highlight text-highlight-foreground"}`}>
                {label[o.status] ?? o.status}
              </span>
              {can(me.role, "editOrgs") && <StatusForm slug={o.slug} status={o.status} />}
              <Link href={`/admin/organizations/${o.slug}`} className="text-[14px] font-semibold text-primary">Open →</Link>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
