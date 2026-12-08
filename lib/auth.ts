import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemo } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { can, type Permission } from "@/lib/permissions";
import type { AdminRole } from "@/lib/types";

export type Session =
  | { kind: "admin"; email: string; userId: string; role: AdminRole; name: string }
  | { kind: "member"; email: string; userId: string; orgSlug: string };

/** Demo mode only: which pretend account is signed in. */
export const DEMO_COOKIE = "haven_demo_session";

export async function getSession(): Promise<Session | null> {
  if (isDemo) {
    const value = (await cookies()).get(DEMO_COOKIE)?.value;
    if (value === "admin") return { kind: "admin", email: "you@givehall.example", userId: "demo-admin", role: "owner", name: "You" };
    if (value === "admin:staff") return { kind: "admin", email: "staff@givehall.example", userId: "t2", role: "staff", name: "Team member" };
    if (value === "admin:volunteer") return { kind: "admin", email: "volunteer@givehall.example", userId: "t4", role: "volunteer", name: "Volunteer" };
    if (value?.startsWith("member:")) {
      return { kind: "member", email: "team@member.example", userId: "demo-member", orgSlug: value.slice(7) };
    }
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const userId = claims.sub as string;
  const email = (claims.email as string) ?? "";

  const { data: admin } = await supabase.from("admins").select("user_id, role, name").eq("user_id", userId).maybeSingle();
  if (admin) return { kind: "admin", email, userId, role: admin.role as AdminRole, name: admin.name || email.split("@")[0] };

  const { data: membership } = await supabase
    .from("org_members")
    .select("organizations(slug)")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();
  const org = membership?.organizations as unknown as { slug: string } | null;
  return org ? { kind: "member", email, userId, orgSlug: org.slug } : null;
}

export async function requireMember() {
  const s = await getSession();
  if (!s) redirect("/sign-in?next=/dashboard");
  if (s.kind !== "member") redirect("/admin");
  return s;
}

export async function requireAdmin() {
  const s = await getSession();
  if (!s) redirect("/sign-in?next=/admin");
  if (s.kind !== "admin") redirect("/dashboard");
  return s;
}

export async function requireOwner() {
  const s = await requireAdmin();
  if (s.role !== "owner") throw new Error("Only owners can manage the Givehall team.");
  return s;
}

/** For admin pages: send people who lack a permission back to the part of admin they can use. */
export async function requirePermission(perm: Permission) {
  const s = await requireAdmin();
  if (!can(s.role, perm)) redirect(s.role === "volunteer" ? "/admin/applications" : "/admin");
  return s;
}
