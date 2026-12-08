"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { accountWithSignInLink, isEmail, orgEmails, removeFromOrg } from "@/lib/accounts";
import { platformUrl } from "@/lib/domains";
import { sendEmail } from "@/lib/email";
import { listTeam } from "@/lib/store";
import { MAX_ORG_PEOPLE, PAYOUT_HOLD_HOURS } from "@/lib/types";

export type ActionState = { ok?: boolean; message?: string };
const DEMO_MSG = "Demo mode: nothing was saved. With Supabase connected this goes live on your website.";
const s = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? "").trim().slice(0, max);

async function orgId(slug: string) {
  const sb = await createClient();
  const { data } = await sb.from("organizations").select("id").eq("slug", slug).single();
  return { sb, id: data?.id as string | undefined };
}

export async function postUpdate(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireMember();
  const title = s(form, "title", 120);
  const body = s(form, "body", 2000);
  if (title.length < 3 || !body) return { message: "Give your update a title and a few words." };
  if (isDemo) return { ok: true, message: DEMO_MSG };

  const { sb, id } = await orgId(me.orgSlug);
  if (!id) return { message: "We couldn't find your organization." };

  let photo_path: string | null = null;
  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 5 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(photo.type)) {
      return { message: "Photos must be JPEG, PNG or WebP and under 5 MB." };
    }
    photo_path = `${id}/${Date.now()}.${photo.type.split("/")[1]}`;
    const up = await sb.storage.from("update-photos").upload(photo_path, photo, { contentType: photo.type });
    if (up.error) return { message: "The photo could not be uploaded. Try a smaller one." };
  }

  const { error } = await sb.from("impact_updates").insert({ org_id: id, title, body, photo_path, created_by: me.userId });
  if (error) return { message: frozenOr(error, "Could not post the update.") };
  revalidatePath("/dashboard/updates");
  return { ok: true, message: "Posted. It is now on your website." };
}

export async function saveSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireMember();
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const { sb, id } = await orgId(me.orgSlug);
  if (!id) return { message: "We couldn't find your organization." };
  const customDomain = s(form, "customDomain", 200).toLowerCase();
  const { error } = await sb.from("organizations").update({
    summary: s(form, "summary", 400),
    story: s(form, "story"),
    contact: { email: s(form, "email", 200), phone: s(form, "phone", 40), whatsapp: s(form, "whatsapp", 40), address: s(form, "address", 300) },
    template: s(form, "template", 40) || "newsprint",
    custom_domain: customDomain || null,
    // A database trigger marks a new or changed domain "pending" until Givehall checks it.
  }).eq("id", id);
  if (error) return { message: frozenOr(error, "Could not save your changes.") };
  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Saved." };
}

/* ------------------------------------------------------------ people and account safety */

const FROZEN = "Your account is frozen while Givehall checks it, so changes are switched off. Contact Givehall if you didn't expect this.";
function frozenOr(error: { message?: string; code?: string }, fallback: string) {
  return /frozen/i.test(error.message ?? "") || error.code === "42501" ? FROZEN : fallback;
}

/** The signed-in member, their organization, and whether they are its main contact. */
async function myOrg() {
  const me = await requireMember();
  const service = createAdminClient();
  const { data: org } = await service.from("organizations").select("id, name, frozen_at").eq("slug", me.orgSlug).single();
  const { data: mine } = await service.from("org_members").select("role").eq("org_id", org?.id).eq("user_id", me.userId).maybeSingle();
  return { me, org: org as { id: string; name: string; frozen_at: string | null } | null, isMain: mine?.role === "main" };
}

/** Emails everyone at the organization, and Givehall's owners and staff, about an account change. */
async function securityNotice(orgId: string, orgName: string, what: string, extraTo: string[] = []) {
  const team = (await listTeam({ asServer: true })).filter((t) => t.role !== "volunteer").map((t) => t.email);
  const to = [...new Set([...(await orgEmails(orgId)), ...extraTo, ...team].filter(Boolean))];
  const text = `${what}\n\nIf this wasn't expected, reply to this email or contact Givehall straight away, and we will freeze the account while we check.\n\nDashboard: ${platformUrl("/dashboard")}`;
  await Promise.all(to.map((addr) => sendEmail({ to: addr, subject: `Account change at ${orgName} on Givehall`, text })));
}

export async function invitePerson(_prev: ActionState, form: FormData): Promise<ActionState> {
  const email = s(form, "email", 200).toLowerCase();
  const title = s(form, "title", 60);
  if (!isEmail(email)) return { message: "Enter their email address." };
  if (!title) return { message: "Choose their title, for example Secretary." };
  if (isDemo) return { ok: true, message: `${DEMO_MSG} In real use ${email} would get a sign-in link.` };
  const { me, org, isMain } = await myOrg();
  if (!org) return { message: "We couldn't find your organization." };
  if (!isMain) return { message: "Only your main contact can add people." };
  if (org.frozen_at) return { message: FROZEN };
  const service = createAdminClient();
  const { count } = await service.from("org_members").select("user_id", { count: "exact", head: true }).eq("org_id", org.id);
  if ((count ?? 0) >= MAX_ORG_PEOPLE) return { message: `You already have ${MAX_ORG_PEOPLE} people. Remove someone first.` };

  const acct = await accountWithSignInLink(email, "/dashboard");
  if ("error" in acct) return { message: `Could not add them: ${acct.error}` };
  const { error } = await service.from("org_members").insert({ org_id: org.id, user_id: acct.userId, role: "member", title, email, added_by: me.userId });
  if (error) return { message: error.code === "23505" ? "They can already sign in." : `Could not add them: ${error.message}` };
  await sendEmail({
    to: email,
    subject: `You can now sign in for ${org.name} on Givehall`,
    text: `${me.email} added you to ${org.name}'s Givehall dashboard as ${title}.\n\nSign in: ${acct.url}\n\nThis link works once. Next time, sign in at ${platformUrl("/sign-in")} with this email address.`,
  });
  await securityNotice(org.id, org.name, `${me.email} added ${email} (${title}) as someone who can sign in for ${org.name}.`);
  revalidatePath("/dashboard/people");
  return { ok: true, message: `${email} was added. They can sign in at ${platformUrl("/sign-in")} with that email.` };
}

export async function removePerson(_prev: ActionState, form: FormData): Promise<ActionState> {
  const userId = s(form, "userId");
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const { me, org, isMain } = await myOrg();
  if (!org) return { message: "We couldn't find your organization." };
  const self = userId === me.userId;
  if (!isMain && !self) return { message: "Only your main contact can remove people." };
  if (org.frozen_at) return { message: FROZEN };
  const service = createAdminClient();
  const { data: row } = await service.from("org_members").select("email").eq("org_id", org.id).eq("user_id", userId).maybeSingle();
  if (!row) return { message: "They are not on your list." };
  const { count } = await service.from("org_members").select("user_id", { count: "exact", head: true }).eq("org_id", org.id);
  if ((count ?? 0) <= 1) return { message: "You're the only person who can sign in. Add someone else first, or contact Givehall." };
  const done = await removeFromOrg(org.id, userId);
  if (done.error) return { message: "Could not remove them." };
  await securityNotice(org.id, org.name, `${me.email} removed ${row.email ?? "a person"} from ${org.name}'s sign-ins.`, row.email ? [row.email] : []);
  revalidatePath("/dashboard/people");
  return { ok: true, message: self ? "You've left this organization." : "Removed. They can no longer sign in." };
}

export async function makeMainContact(_prev: ActionState, form: FormData): Promise<ActionState> {
  const userId = s(form, "userId");
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const { me, org, isMain } = await myOrg();
  if (!org) return { message: "We couldn't find your organization." };
  if (!isMain) return { message: "Only your main contact can hand this over." };
  if (org.frozen_at) return { message: FROZEN };
  const service = createAdminClient();
  const { data: row } = await service.from("org_members").update({ role: "main" }).eq("org_id", org.id).eq("user_id", userId).select("email").maybeSingle();
  if (!row) return { message: "They are not on your list." };
  await service.from("org_members").update({ role: "member" }).eq("org_id", org.id).eq("user_id", me.userId);
  await securityNotice(org.id, org.name, `${me.email} made ${row.email} the main contact for ${org.name}.`);
  revalidatePath("/dashboard/people");
  return { ok: true, message: "Done. They are now your main contact." };
}

export async function requestPayoutChange(_prev: ActionState, form: FormData): Promise<ActionState> {
  const details = s(form, "payout", 500);
  if (details.length < 5) return { message: "Enter the new account details in full." };
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const { me, org } = await myOrg();
  if (!org) return { message: "We couldn't find your organization." };
  if (org.frozen_at) return { message: FROZEN };
  const sb = await createClient();
  const { error } = await sb.from("organizations").update({ payout_pending: details }).eq("id", org.id);
  if (error) return { message: frozenOr(error, "Could not save the request.") };
  await securityNotice(org.id, org.name,
    `${me.email} asked to change where ${org.name}'s donations are paid to. The new account is: ${details}\n\nThe change takes effect in ${PAYOUT_HOLD_HOURS} hours. Anyone at ${org.name} can cancel it from the dashboard before then.`);
  revalidatePath("/dashboard/settings");
  return { ok: true, message: `Requested. It takes effect in ${PAYOUT_HOLD_HOURS} hours, and everyone at your organization has been emailed.` };
}

export async function cancelPayoutChange(_prev: ActionState, _form: FormData): Promise<ActionState> {
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const { me, org } = await myOrg();
  if (!org) return { message: "We couldn't find your organization." };
  const sb = await createClient();
  const { error } = await sb.from("organizations").update({ payout_pending: null }).eq("id", org.id);
  if (error) return { message: frozenOr(error, "Could not cancel it. Contact Givehall.") };
  await securityNotice(org.id, org.name, `${me.email} cancelled the pending change to ${org.name}'s payout account. Nothing was changed.`);
  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Cancelled. Your payout account stays as it was." };
}
