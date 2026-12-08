import { PrintButton } from "@/components/print-button";
import { VerifiedStamp } from "@/components/verified-badge";
import { requireMember } from "@/lib/auth";
import { platformUrl, siteHost } from "@/lib/domains";
import { money } from "@/lib/format";
import { donationInsights, visitInsights } from "@/lib/insights";
import { getDonations, getOrg, getVisits } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Grant report" };

export default async function ReportPage() {
  const me = await requireMember();
  const org = (await getOrg(me.orgSlug))!;
  const [donations, visits] = await Promise.all([getDonations(org), getVisits(org)]);
  const d = donationInsights(donations);
  const v = visitInsights(visits.days);
  const cur = org.currency;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between gap-4 print:hidden">
        <p className="text-[14px] text-muted-foreground">Check the figures, then print or save as PDF.</p>
        <PrintButton />
      </div>
      <article className="border border-ink bg-white p-6 text-[#141414] sm:p-10 print:border-0 print:p-0">
        <header className="flex items-start justify-between gap-6 border-b-[3px] border-[#141414] pb-5">
          <div>
            <p className="text-[12px] font-bold tracking-wide text-primary uppercase">Impact summary · {d.period}</p>
            <h2 className="mt-1 text-[34px] leading-[1.05] font-semibold">{org.name}</h2>
            <p className="mt-1 text-[14px]">{org.type} · {org.city}, {org.country}{org.founded ? ` · Since ${org.founded}` : ""}</p>
          </div>
          <VerifiedStamp className="size-24 shrink-0" date={formatDate(org.verifiedOn).toUpperCase()} />
        </header>
        <p className="mt-5 text-[16px] leading-relaxed">{org.story}</p>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[#141414] py-5 sm:grid-cols-4">
          {[
            ["Raised", money(d.total, cur)],
            ["Gifts", d.gifts.toLocaleString("en")],
            ["Monthly givers", d.recurring.toLocaleString("en")],
            ["Website visitors (30 days)", v.visitors.toLocaleString("en")],
          ].map(([k, val]) => (
            <div key={k}>
              <dt className="text-[12px] font-semibold">{k}</dt>
              <dd className="font-display text-[24px] font-semibold tabular-nums">{val}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <section>
            <h3 className="text-[18px] font-semibold">Where the money went</h3>
            <table className="mt-2 w-full text-[14px]">
              <tbody>
                {d.byProject.map((p) => (
                  <tr key={p.label} className="border-b border-[#E3E0D9]">
                    <td className="py-1.5">{p.label}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(p.value, cur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section>
            <h3 className="text-[18px] font-semibold">Recent news</h3>
            <ul className="mt-2 space-y-2 text-[14px]">
              {org.updates.slice(0, 3).map((u) => (
                <li key={u.title}><strong>{formatDate(u.date)}:</strong> {u.title}</li>
              ))}
            </ul>
          </section>
        </div>
        <footer className="mt-8 border-t border-[#E3E0D9] pt-3 text-[12px]">
          Website: {siteHost(org)} · Verified by Givehall on {formatDate(org.verifiedOn)} · Check this organization at {platformUrl(`/organizations/${org.slug}`).replace(/^https?:\/\//, "")}
        </footer>
      </article>
    </div>
  );
}
