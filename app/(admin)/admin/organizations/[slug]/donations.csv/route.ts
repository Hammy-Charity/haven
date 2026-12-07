import { requirePermission } from "@/lib/auth";
import { getDonations, getOrg, logAction } from "@/lib/store";

const cell = (v: string | number | boolean | undefined) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET(_req: Request, ctx: RouteContext<"/admin/organizations/[slug]/donations.csv">) {
  const me = await requirePermission("viewOrgData");
  const { slug } = await ctx.params;
  const org = await getOrg(slug);
  if (!org) return new Response("Not found", { status: 404 });
  const rows = await getDonations(org);
  // Exporting supporters' personal data is recorded in the activity log.
  await logAction({ userId: me.userId, name: me.name }, "downloaded the supporter list of", org.name, slug);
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
