import type { Donation, VisitDay } from "@/lib/types";

const monthName = (ym: string) =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
const monthLong = (ym: string) =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const dayShort = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function donationInsights(donations: Donation[]) {
  const total = donations.reduce((s, d) => s + d.amount, 0);
  const byMonthMap = new Map<string, number>();
  for (const d of donations) byMonthMap.set(d.date.slice(0, 7), (byMonthMap.get(d.date.slice(0, 7)) ?? 0) + d.amount);
  const monthsSorted = [...byMonthMap.keys()].sort();
  const byMonth = monthsSorted.map((m) => ({ label: monthName(m), detail: monthLong(m), value: byMonthMap.get(m)! }));
  const group = (key: "project" | "provider") => {
    const m = new Map<string, number>();
    for (const d of donations) m.set(d[key], (m.get(d[key]) ?? 0) + d.amount);
    return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  };
  const named = new Set(donations.filter((d) => d.email).map((d) => d.email));
  const thisMonthKey = monthsSorted.at(-1);
  const prevMonthKey = monthsSorted.at(-2);
  return {
    total,
    gifts: donations.length,
    donors: named.size,
    anonymousGifts: donations.filter((d) => !d.email).length,
    recurring: donations.filter((d) => d.recurring).length,
    average: donations.length ? total / donations.length : 0,
    thisMonth: thisMonthKey ? { label: monthLong(thisMonthKey), value: byMonthMap.get(thisMonthKey)! } : null,
    lastMonth: prevMonthKey ? { label: monthLong(prevMonthKey), value: byMonthMap.get(prevMonthKey)! } : null,
    byMonth,
    byProject: group("project"),
    byProvider: group("provider"),
    period: monthsSorted.length ? `${monthLong(monthsSorted[0])} to ${monthLong(monthsSorted.at(-1)!)}` : "",
  };
}

export function visitInsights(days: VisitDay[]) {
  const visitors = days.reduce((s, d) => s + d.visitors, 0);
  const views = days.reduce((s, d) => s + d.views, 0);
  const half = Math.floor(days.length / 2);
  const firstHalf = days.slice(0, half).reduce((s, d) => s + d.visitors, 0);
  const secondHalf = days.slice(half).reduce((s, d) => s + d.visitors, 0);
  const best = days.reduce((b, d) => (d.visitors > b.visitors ? d : b), days[0] ?? { date: "", visitors: 0, views: 0 });
  return {
    visitors,
    views,
    change: firstHalf ? Math.round(((secondHalf - firstHalf) / firstHalf) * 100) : 0,
    best: best.date ? { label: dayShort(best.date), value: best.visitors } : null,
    series: days.map((d) => ({ label: dayShort(d.date), value: d.visitors })),
    period: days.length ? `${dayShort(days[0].date)} to ${dayShort(days.at(-1)!.date)}` : "",
  };
}

export { dayShort };
