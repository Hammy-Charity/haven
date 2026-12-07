import { requireMember } from "@/lib/auth";
import { getDonations, getOrg } from "@/lib/store";

const cell = (v: string | number | boolean | undefined) => {
  const s = String(v ?? "");
  // Quote every cell, and stop spreadsheet formula injection (=, +, -, @ at the start).
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET() {
  const me = await requireMember();
  const org = await getOrg(me.orgSlug);
  if (!org) return new Response("Not found", { status: 404 });
  const rows = await getDonations(org);
  const header = ["Date", "Supporter", "Email", "Project", "Payment method", `Amount (${org.currency})`, "Monthly"];
  const csv = [header, ...rows.map((d) => [d.date, d.donor, d.email ?? "", d.project, d.provider, d.amount, d.recurring ? "yes" : "no"])]
    .map((r) => r.map(cell).join(","))
    .join("\r\n");
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${org.slug}-donations.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
