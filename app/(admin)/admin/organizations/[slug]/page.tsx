import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityList } from "@/components/activity-list";
import { Panel, Stat } from "@/components/app-shell";
import { EditOrgForm, FreezeForm, HideUpdateForm, OrgAccountInviteForm, PayoutDecisionForm, RemoveOrgAccountForm, ReplaceEmailForm, StatusForm } from "@/components/admin-forms";
import { ColumnChart, LineChart, RankBars } from "@/components/charts";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { siteHost, siteUrl, subdomainHost } from "@/lib/domains";
import { money } from "@/lib/format";
import { dayShort, donationInsights, visitInsights } from "@/lib/insights";
import { getAudit, getDonations, getOrg, getOrgAccounts, getOrgPrivate, getVisits } from "@/lib/store";
import { formatDate } from "@/lib/utils";

const statusLabel: Record<string, string> = { onboarding: "Setting up", live: "Live", paused: "Paused" };
const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "Never";

export default async function AdminOrgPage(props: PageProps<"/admin/organizations/[slug]">) {
  const { slug } = await props.params;
  const [me, org] = await Promise.all([requirePermission("viewOrgData"), getOrg(slug)]);
  if (!org) notFound();
  const canEdit = can(me.role, "editOrgs");
  const [donations, visits, priv, accounts, audit] = await Promise.all([
    getDonations(org), getVisits(org), getOrgPrivate(slug), getOrgAccounts(slug), getAudit({ orgSlug: slug, limit: 20 }),
  ]);
  const d = donationInsights(donations);
  const v = visitInsights(visits.days);
  const cur = org.currency;
  const status = priv?.status ?? "live";

  return (
    <div className="space-y-12">
      <div>
        <Link href="/admin/organizations" className="text-[14px] font-semibold text-primary hover:underline">← All organizations</Link>
        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            {priv?.frozenAt && <p className="mb-2 inline-block bg-primary px-2 py-0.5 text-[13px] font-bold text-primary-foreground uppercase">Frozen{priv.frozenReason ? `: ${priv.frozenReason}` : ""}</p>}
            <p className="text-[13px] font-bold text-primary uppercase">{statusLabel[status]} · Verified {formatDate(org.verifiedOn)}{org.isPilot ? " · Pilot partner" : ""}</p>
            <h2 className="mt-1 text-[36px] leading-[1.05] font-semibold tracking-[-0.02em]">{org.name}</h2>
            <p className="mt-1 text-[15px] text-muted-foreground">
              {org.type} · {org.city}, {org.country} ·{" "}
              <a href={siteUrl(org)} className="font-semibold text-foreground underline decoration-primary underline-offset-2">{siteHost(org)} ↗</a>
            </p>
          </div>
          {canEdit && <StatusForm slug={slug} status={status} />}
        </div>
      </div>

      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Raised so far" value={money(d.total, cur)} note={d.period} />
        <Stat label="Gifts" value={d.gifts.toLocaleString("en")} note={`${d.donors} named supporters, ${d.recurring} monthly`} />
        <Stat label="Visitors, last 30 days" value={v.visitors.toLocaleString("en")} note={`${v.change >= 0 ? "Up" : "Down"} ${Math.abs(v.change)}%`} />
        <Stat label="Dashboard sign-ins" value={String(accounts.length)} note={`Last active ${when(accounts.map((a) => a.lastSignIn).filter(Boolean).sort().at(-1))}`} />
      </div>

      <div className="grid gap-12 lg:grid-cols-2">
        <Panel title="Donations by month" action={<a href={`/admin/organizations/${slug}/donations.csv`} className="text-[14px] font-semibold text-primary">Download CSV</a>}>
          {d.byMonth.length ? <ColumnChart data={d.byMonth} unit={{ kind: "money", currency: cur }} valueLabel={`Raised (${cur})`} /> : <p className="text-muted-foreground">No donations yet.</p>}
        </Panel>
        <Panel title="Visitors per day">
          {v.series.length ? <LineChart data={v.series} valueLabel="Visitors" /> : <p className="text-muted-foreground">No visits recorded yet.</p>}
        </Panel>
      </div>

      <div className="grid gap-12 md:grid-cols-3">
        <Panel title="By project"><RankBars data={d.byProject} unit={{ kind: "money", currency: cur }} /></Panel>
        <Panel title="By payment method"><RankBars data={d.byProvider} unit={{ kind: "money", currency: cur }} /></Panel>
        <Panel title="Visitors came from"><RankBars data={visits.sources} /></Panel>
      </div>

      <Panel title="Latest gifts">
        <div className="overflow-x-auto">
          <table className="stack w-full border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-ink text-left">
                <th className="py-2 pr-4 font-semibold">Date</th><th className="py-2 pr-4 font-semibold">Supporter</th><th className="py-2 pr-4 font-semibold">Email</th>
                <th className="py-2 pr-4 font-semibold">Project</th><th className="py-2 pr-4 font-semibold">Method</th><th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {donations.slice(0, 12).map((g) => (
                <tr key={g.id} className="border-b border-border">
                  <td data-l="Date" className="py-2 pr-4 whitespace-nowrap">{dayShort(g.date)}</td>
                  <td data-l="Supporter" className="py-2 pr-4">{g.donor}</td>
                  <td data-l="Email" className="py-2 pr-4 break-all">{g.email ?? "Hidden (anonymous)"}</td>
                  <td data-l="Project" className="py-2 pr-4">{g.project}</td>
                  <td data-l="Method" className="py-2 pr-4">{g.provider}</td>
                  <td data-l="Amount" className="py-2 text-right font-semibold whitespace-nowrap tabular-nums">{money(g.amount, cur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[13px] text-muted-foreground">Supporter details are personal data: use them only to run Givehall, and never share them outside the team.</p>
      </Panel>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Panel title="Their updates">
          <ol>
            {org.updates.map((u) => {
              const hidden = u.hidden || priv?.hiddenUpdates.includes(u.title);
              return (
                <li key={u.date + u.title} className="border-b border-border py-4">
                  <p className="text-[13px] font-bold text-primary">{formatDate(u.date)}{hidden && <span className="ml-2 bg-highlight px-1.5 text-highlight-foreground">hidden from their site</span>}</p>
                  <h3 className="mt-1 text-[20px] leading-snug font-semibold">{u.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{u.body}</p>
                  {canEdit && <HideUpdateForm slug={slug} updateId={u.id ?? u.title} title={u.title} hidden={hidden} />}
                </li>
              );
            })}
          </ol>
        </Panel>

        <div className="space-y-12">
          <Panel title="Who can sign in">
            <ul className="mb-5">
              {accounts.map((a) => (
                <li key={a.userId} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3">
                  <span>
                    <span className="font-semibold break-all">{a.email}</span>
                    <span className="block text-[13px] text-muted-foreground">
                      {a.title ?? "No title"}{a.role === "main" ? " · Main contact" : ""} · {a.invited ? "Invited, not signed in yet" : `Last signed in ${when(a.lastSignIn)}`}
                    </span>
                  </span>
                  {canEdit && <RemoveOrgAccountForm slug={slug} userId={a.userId} email={a.email} />}
                </li>
              ))}
            </ul>
            {canEdit && <OrgAccountInviteForm slug={slug} />}
          </Panel>

          {canEdit && (
            <Panel title="Account recovery">
              <div className="space-y-8">
                <div>
                  <h3 className="mb-2 text-[17px] font-semibold">1. Freeze while you check</h3>
                  <p className="mb-3 text-[14px] text-muted-foreground">They can still sign in and look, but can&apos;t edit their site, post, change people or touch payout details.</p>
                  <FreezeForm slug={slug} frozen={!!priv?.frozenAt} />
                </div>
                <div>
                  <h3 className="mb-2 text-[17px] font-semibold">2. Replace a lost or hacked email</h3>
                  <p className="mb-3 text-[14px] text-muted-foreground">The new email keeps the same title and access. The old one is signed out everywhere.</p>
                  <ReplaceEmailForm slug={slug} accounts={accounts.map((a) => ({ userId: a.userId, email: a.email }))} />
                </div>
              </div>
            </Panel>
          )}

          <Panel title="Private to the Givehall team">
            <dl className="space-y-3 text-[15px]">
              <div><dt className="text-muted-foreground">Payout account</dt><dd className="font-semibold">{priv?.payoutDetails ?? "Not recorded"}</dd></div>
              {priv?.payoutPending && (
                <div className="bg-highlight px-3 py-2 text-highlight-foreground">
                  <dt className="font-semibold">Change requested {when(priv.payoutPendingAt)}</dt>
                  <dd className="mb-2">{priv.payoutPending}. Applies automatically 48 hours after the request unless cancelled.</dd>
                  {canEdit && <PayoutDecisionForm slug={slug} />}
                </div>
              )}
              <div><dt className="text-muted-foreground">Interview notes</dt><dd>{priv?.interviewNotes ?? "None"}</dd></div>
              <div><dt className="text-muted-foreground">Addresses</dt><dd>{subdomainHost(org)}{org.customDomain ? ` and ${org.customDomain.host} (${org.customDomain.status})` : ""}</dd></div>
              {priv?.applicationId && (
                <div><dt className="text-muted-foreground">Original application</dt><dd><Link href={`/admin/applications/${priv.applicationId}`} className="font-semibold text-primary hover:underline">Open the application →</Link></dd></div>
              )}
            </dl>
          </Panel>
        </div>
      </div>

      {canEdit ? (
        <Panel title="Edit their details">
          <p className="mb-5 max-w-2xl text-[15px] text-muted-foreground">You can change anything here, including the fields members can&apos;t edit themselves. Every change is recorded in the activity log.</p>
          <div className="max-w-3xl">
            <EditOrgForm
              org={{ slug, name: org.name, shortName: org.shortName, city: org.city, country: org.country, summary: org.summary, story: org.story, template: org.template, isPilot: org.isPilot, customDomain: org.customDomain }}
              priv={{ payoutDetails: priv?.payoutDetails, interviewNotes: priv?.interviewNotes }}
            />
          </div>
        </Panel>
      ) : (
        <p className="bg-highlight px-3 py-2 text-[14px] text-highlight-foreground">You have read-only access, so editing is switched off.</p>
      )}

      <Panel title="Activity for this organization">
        <ActivityList entries={audit} />
      </Panel>
    </div>
  );
}
