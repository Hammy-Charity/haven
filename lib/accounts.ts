import "server-only";
import { platformUrl } from "@/lib/domains";
import { createAdminClient } from "@/lib/supabase/server";

export const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/**
 * Makes sure a confirmed account exists for this email and returns a one-time
 * sign-in link for it. Accounts are created already confirmed: with public
 * sign-ups off, Supabase refuses sign-in emails to unconfirmed accounts.
 */
export async function accountWithSignInLink(email: string, next: string) {
  const service = createAdminClient();
  // Fails harmlessly if the account already exists.
  await service.auth.admin.createUser({ email, email_confirm: true });
  const link = await service.auth.admin.generateLink({ type: "magiclink", email });
  if (link.error || !link.data.user) return { error: link.error?.message ?? "Could not create the account." };
  const user = link.data.user;
  if (!user.email_confirmed_at) await service.auth.admin.updateUserById(user.id, { email_confirm: true });
  const p = link.data.properties;
  const url = platformUrl(`/auth/confirm?token_hash=${p.hashed_token}&type=${p.verification_type}&next=${encodeURIComponent(next)}`);
  return { userId: user.id, url };
}

/**
 * Takes away an account's access to an organization. If the person has no other
 * role on Givehall, the account itself is deleted, which also signs it out everywhere.
 */
export async function removeFromOrg(orgId: string, userId: string) {
  const service = createAdminClient();
  const { error } = await service.from("org_members").delete().eq("org_id", orgId).eq("user_id", userId);
  if (error) return { error: error.message };
  const [{ count: others }, { data: admin }] = await Promise.all([
    service.from("org_members").select("user_id", { count: "exact", head: true }).eq("user_id", userId),
    service.from("admins").select("user_id").eq("user_id", userId).maybeSingle(),
  ]);
  if (!others && !admin) await service.auth.admin.deleteUser(userId);
  return {};
}

/** Everyone who signs in for an organization, for security notices. */
export async function orgEmails(orgId: string) {
  const { data } = await createAdminClient().from("org_members").select("email").eq("org_id", orgId);
  return (data ?? []).map((r) => r.email as string | null).filter((e): e is string => !!e);
}
