import { LineChart, RankBars } from "@/components/charts";
import { Panel, Stat } from "@/components/app-shell";
import { requireMember } from "@/lib/auth";
import { visitInsights } from "@/lib/insights";
import { getOrg, getVisits } from "@/lib/store";

export const metadata = { title: "Visitors" };

export default async function VisitorsPage() {
  const me = await requireMember();
  const org = (await getOrg(me.orgSlug))!;
  const visits = await getVisits(org);
  const v = visitInsights(visits.days);

  return (
    <div className="space-y-12">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Visitors, last 30 days" value={v.visitors.toLocaleString("en")} note={v.period} />
        <Stat label="Pages viewed" value={v.views.toLocaleString("en")} />
        <Stat label="Trend" value={`${v.change >= 0 ? "+" : "−"}${Math.abs(v.change)}%`} note="Last 15 days against the 15 before" />
        <Stat label="Busiest day" value={v.best ? v.best.value.toLocaleString("en") : "–"} note={v.best ? `${v.best.label}. Did you share an update that day?` : undefined} />
      </div>

      <Panel title="Visitors per day">
        <LineChart data={v.series} valueLabel="Visitors" height={260} />
      </Panel>

      <div className="grid gap-12 md:grid-cols-2">
        <Panel title="Where visitors came from">
          <RankBars data={visits.sources} />
        </Panel>
        <Panel title="Where visitors are">
          <RankBars data={visits.countries} />
        </Panel>
      </div>

      <p className="max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        We count visits without cookies and without storing anyone&apos;s IP address, so your supporters&apos; privacy is
        protected and no cookie banner is needed.
      </p>
    </div>
  );
}
