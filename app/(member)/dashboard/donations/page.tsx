import { ColumnChart, RankBars } from "@/components/charts";
import { Panel, Stat } from "@/components/app-shell";
import { requireMember } from "@/lib/auth";
import { money } from "@/lib/format";
import { dayShort, donationInsights } from "@/lib/insights";
import { getDonations, getOrg } from "@/lib/store";

export const metadata = { title: "Donations" };

export default async function DonationsPage() {
  const me = await requireMember();
  const org = (await getOrg(me.orgSlug))!;
  const donations = await getDonations(org);
  const d = donationInsights(donations);
  const cur = org.currency;
  const unit = { kind: "money" as const, currency: cur };

  return (
    <div className="space-y-12">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Raised so far" value={money(d.total, cur)} note={d.period} />
        <Stat label="Average gift" value={money(d.average, cur)} />
        <Stat label="Named supporters" value={d.donors.toLocaleString("en")} note={`Plus ${d.anonymousGifts} anonymous gifts`} />
        <Stat label="Monthly givers" value={d.recurring.toLocaleString("en")} note="Gifts set to repeat" />
      </div>

      <Panel title="Raised each month">
        <ColumnChart data={d.byMonth} unit={unit} valueLabel={`Raised (${cur})`} height={260} />
      </Panel>

      <div className="grid gap-12 md:grid-cols-2">
        <Panel title="By project">
          <RankBars data={d.byProject} unit={unit} />
        </Panel>
        <Panel title="By payment method">
          <RankBars data={d.byProvider} unit={unit} />
        </Panel>
      </div>

      <Panel title="All gifts" action={<a href="/dashboard/downloads/donors.csv" className="text-[14px] font-semibold text-primary">Download CSV</a>}>
        <div className="overflow-x-auto">
          <table className="stack w-full border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-ink text-left">
                <th className="py-2 pr-4 font-semibold">Date</th>
                <th className="py-2 pr-4 font-semibold">Supporter</th>
                <th className="py-2 pr-4 font-semibold">Project</th>
                <th className="py-2 pr-4 font-semibold">Method</th>
                <th className="py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {donations.slice(0, 40).map((g) => (
                <tr key={g.id} className="border-b border-border">
                  <td data-l="Date" className="py-2 pr-4 whitespace-nowrap">{dayShort(g.date)}</td>
                  <td data-l="Supporter" className="py-2 pr-4">{g.donor}{g.recurring && <span className="ml-2 bg-highlight px-1.5 text-[12px] text-highlight-foreground">monthly</span>}</td>
                  <td data-l="Project" className="py-2 pr-4">{g.project}</td>
                  <td data-l="Method" className="py-2 pr-4">{g.provider}</td>
                  <td data-l="Amount" className="py-2 text-right font-semibold whitespace-nowrap tabular-nums">{money(g.amount, cur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {donations.length > 40 && <p className="mt-3 text-[13px] text-muted-foreground">Showing the latest 40 of {donations.length} gifts. The CSV has them all.</p>}
      </Panel>
    </div>
  );
}
