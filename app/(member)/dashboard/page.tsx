import Link from "next/link";
import { ColumnChart, LineChart } from "@/components/charts";
import { Panel, Stat } from "@/components/app-shell";
import { requireMember } from "@/lib/auth";
import { money } from "@/lib/format";
import { donationInsights, visitInsights, dayShort } from "@/lib/insights";
import { getDonations, getOrg, getVisits } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default async function Overview() {
  const me = await requireMember();
  const org = (await getOrg(me.orgSlug))!;
  const [donations, visits] = await Promise.all([getDonations(org), getVisits(org)]);
  const d = donationInsights(donations);
  const v = visitInsights(visits.days);
  const cur = org.currency;

  return (
    <div className="space-y-12">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Raised so far" value={money(d.total, cur)} note={d.period} />
        <Stat label={`Raised in ${d.thisMonth?.label ?? "this month"}`} value={money(d.thisMonth?.value ?? 0, cur)} note="Month to date" />
        <Stat label="Gifts" value={d.gifts.toLocaleString("en")} note={`${d.donors} named supporters, ${d.recurring} monthly`} />
        <Stat label="Visitors, last 30 days" value={v.visitors.toLocaleString("en")} note={`${v.change >= 0 ? "Up" : "Down"} ${Math.abs(v.change)}% on the 15 days before`} />
      </div>

      <div className="grid gap-12 lg:grid-cols-2">
        <Panel title="Donations by month" action={<Link href="/dashboard/donations" className="text-[14px] font-semibold text-primary">Details →</Link>}>
          {d.byMonth.length ? <ColumnChart data={d.byMonth} unit={{ kind: "money", currency: cur }} valueLabel={`Raised (${cur})`} /> : <Empty>No donations yet.</Empty>}
        </Panel>
        <Panel title="Visitors per day" action={<Link href="/dashboard/visitors" className="text-[14px] font-semibold text-primary">Details →</Link>}>
          {v.series.length ? <LineChart data={v.series} valueLabel="Visitors" /> : <Empty>No visits recorded yet.</Empty>}
        </Panel>
      </div>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Latest gifts">
          <ul>
            {donations.slice(0, 6).map((g) => (
              <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-border py-2.5 text-[15px]">
                <span>
                  <span className="font-semibold">{g.donor}</span>
                  <span className="text-muted-foreground"> · {g.project}</span>
                </span>
                <span className="font-semibold whitespace-nowrap tabular-nums">{money(g.amount, cur)}</span>
                <span className="col-span-2 text-[13px] text-muted-foreground">{dayShort(g.date)} · {g.provider}{g.recurring ? " · monthly" : ""}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Your latest update" action={<Link href="/dashboard/updates" className="text-[14px] font-semibold text-primary">Post an update →</Link>}>
          {org.updates[0] ? (
            <article>
              <p className="text-[13px] font-bold text-primary">{formatDate(org.updates[0].date)}</p>
              <h3 className="mt-1 text-[22px] leading-snug font-semibold">{org.updates[0].title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{org.updates[0].body}</p>
            </article>
          ) : (
            <Empty>Nothing posted yet. Supporters love seeing a photo and a few words.</Empty>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-input p-6 text-[15px] text-muted-foreground">{children}</p>;
}
