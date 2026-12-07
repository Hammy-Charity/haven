import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { canDecide } from "@/lib/permissions";
import { ActivityList } from "@/components/activity-list";
import { Panel, Stat } from "@/components/app-shell";
import { money } from "@/lib/format";
import { donationInsights, visitInsights } from "@/lib/insights";
import { getAudit, getDonations, getVisits, listApplications, listOrgs } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Admin overview" };

const statusLabel: Record<string, string> = { onboarding: "Setting up", live: "Live", paused: "Paused" };

export default async function AdminOverview() {
  const me = await requirePermission("viewOrgData");
  const [orgs, apps, audit] = await Promise.all([listOrgs(), listApplications(), getAudit({ limit: 8 })]);
  const rows = await Promise.all(
    orgs.map(async (o) => {
      const [d, v] = await Promise.all([getDonations(o), getVisits(o)]);
      return { org: o, d: donationInsights(d), v: visitInsights(v.days) };
    }),
  );
  const pending = apps.filter((a) => a.status === "pending").length;
  const awaiting = apps.filter((a) => a.status === "awaiting_approval" && canDecide(me, a)).length;

  return (
    <div className="space-y-12">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Member organizations" value={String(orgs.length)} note={`${orgs.filter((o) => o.status === "live").length} live, ${orgs.filter((o) => o.status === "onboarding").length} setting up`} />
        {me.role === "owner" || awaiting > 0 ? (
          <Stat label="Ready for your approval" value={String(awaiting)} note={`${pending} more still in review`} />
        ) : (
          <Stat label="Waiting for review" value={String(pending)} note={pending ? "Applications to read" : "All caught up"} />
        )}
        <Stat label="Gifts across all members" value={rows.reduce((s, r) => s + r.d.gifts, 0).toLocaleString("en")} note="Since giving was switched on" />
        <Stat label="Visitors, last 30 days" value={rows.reduce((s, r) => s + r.v.visitors, 0).toLocaleString("en")} note="All member websites" />
      </div>

      <Panel title="Every organization at a glance" action={<Link href="/admin/organizations" className="text-[14px] font-semibold text-primary">Manage →</Link>}>
        <div className="overflow-x-auto">
          <table className="stack w-full border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-ink text-left">
                <th className="py-2 pr-4 font-semibold">Organization</th>
                <th className="py-2 pr-4 font-semibold">Status</th>
                <th className="py-2 pr-4 text-right font-semibold">Raised</th>
                <th className="py-2 pr-4 text-right font-semibold">Gifts</th>
                <th className="py-2 pr-4 text-right font-semibold">Visitors (30 days)</th>
                <th className="py-2 font-semibold">Last update</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ org, d, v }) => (
                <tr key={org.slug} className="border-b border-border">
                  <td data-l="Organization" className="py-2.5 pr-4">
                    <Link href={`/admin/organizations/${org.slug}`} className="font-semibold underline decoration-primary underline-offset-2">{org.name}</Link>
                    <span className="block text-[13px] text-muted-foreground">{org.city}, {org.country}</span>
                  </td>
                  <td data-l="Status" className="py-2.5 pr-4">{statusLabel[org.status] ?? org.status}</td>
                  <td data-l="Raised" className="py-2.5 pr-4 text-right whitespace-nowrap tabular-nums">{money(d.total, org.currency)}</td>
                  <td data-l="Gifts" className="py-2.5 pr-4 text-right tabular-nums">{d.gifts.toLocaleString("en")}</td>
                  <td data-l="Visitors" className="py-2.5 pr-4 text-right tabular-nums">{v.visitors.toLocaleString("en")}</td>
                  <td data-l="Last update" className="py-2.5 whitespace-nowrap">{org.updates[0] ? formatDate(org.updates[0].date) : "None yet"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] text-muted-foreground">Amounts are in each organization&apos;s own currency, so they aren&apos;t added together.</p>
      </Panel>

      <Panel title="Recent activity" action={<Link href="/admin/team" className="text-[14px] font-semibold text-primary">Full log →</Link>}>
        <ActivityList entries={audit} />
      </Panel>
    </div>
  );
}
