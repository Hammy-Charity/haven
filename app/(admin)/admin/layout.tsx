import { AppShell } from "@/components/app-shell";
import { requireAdmin } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { can, roleLabel } from "@/lib/permissions";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const seesOrgs = can(me.role, "viewOrgData");
  const nav = [
    ...(seesOrgs ? [{ href: "/admin", label: "Overview" }] : []),
    { href: "/admin/applications", label: "Applications" },
    ...(seesOrgs ? [{ href: "/admin/organizations", label: "Organizations" }, { href: "/admin/blog", label: "Blog" }, { href: "/admin/team", label: "Team & activity" }] : []),
  ];
  return (
    <AppShell label="Admin" title="Givehall admin" demo={isDemo} meta={<>Signed in as {me.email} · {roleLabel[me.role]}</>} nav={nav}>
      {children}
    </AppShell>
  );
}
