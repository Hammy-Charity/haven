"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { can, canDecide, canSeeApplication, roleLabel, type Permission } from "@/lib/permissions";
import type { AdminRole } from "@/lib/types";
import { isDemo } from "@/lib/env";
import { esc, sendEmail } from "@/lib/email";
import { isValidSubdomain, platformUrl, rootDomain } from "@/lib/domains";
import { getApplication, listTeam, logAction } from "@/lib/store";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { accountWithSignInLink, orgEmails, removeFromOrg } from "@/lib/accounts";

export type ActionState = { ok?: boolean; message?: string };
const DEMO_MSG = "Demo mode: nothing was saved or sent. Connect Supabase to make this real.";
const READ_ONLY = "Your role can't do this. Ask an owner if you need it.";
const OWNER_ONLY = "You can't make the final decision on this one. Recommend it instead and it goes to the owner.";
const NOT_ASSIGNED = "You're not assigned to this organization.";

/** The signed-in team member, if they may make the final decision on this application. */
async function decider(applicationId: string) {
  const me = await requireAdmin();
  const app = await getApplication(applicationId);
  return { me: app && canDecide(me, app) ? me : null, app };
}

/** Returns the signed-in team member if their role allows `perm`, otherwise null. */
async function allowed(perm: Permission) {
  const me = await requireAdmin();
  return can(me.role, perm) ? me : null;
}
/** Editing live organizations: owners and staff. */
const editor = () => allowed("editOrgs");
const undecided = (status?: string) => status === "pending" || status === "awaiting_approval";
const actor = (me: { userId: string; name: string }) => ({ userId: me.userId, name: me.name });
const s = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? "").trim().slice(0, max);

export async function addNote(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await allowed("reviewApplications");
  if (!admin) return { message: READ_ONLY };
  const noteApp = await getApplication(s(form, "applicationId"));
  if (!noteApp || !canSeeApplication(admin, noteApp)) return { message: NOT_ASSIGNED };
  const body = s(form, "body");
  if (!body) return { message: "Write a note first." };
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const sb = await createClient();
  const { error } = await sb.from("application_notes").insert({
    application_id: s(form, "applicationId"), author_id: admin.userId, author_name: admin.name, body,
  });
  if (error) return { message: "Could not save the note." };
  await logAction(actor(admin), "added a note to", noteApp.orgName);
  revalidatePath(`/admin/applications/${s(form, "applicationId")}`);
  return { ok: true, message: "Note saved." };
}

export async function declineApplication(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { me: admin, app } = await decider(s(form, "applicationId"));
  if (!admin) return { message: OWNER_ONLY };
  if (!app || !undecided(app.status)) return { message: "This application has already been decided." };
  if (isDemo) return { ok: true, message: DEMO_MSG };

  const sb = await createClient();
  const { error } = await sb.from("applications")
    .update({ status: "declined", decided_at: new Date().toISOString(), decided_by: admin.userId }).eq("id", app.id);
  if (error) return { message: "Could not update the application." };

  if (form.get("notify") === "on") {
    const reason = s(form, "reason");
    await sendEmail({
      to: app.email,
      subject: "Your application to Givehall",
      text: `Dear ${app.contactName},\n\nThank you for applying to Givehall on behalf of ${app.orgName}. After reviewing your application we are not able to approve it at this time.${reason ? `\n\n${reason}` : ""}\n\nYou are welcome to apply again in the future.\n\nWith best wishes,\nGivehall`,
    });
  }
  await logAction(actor(admin), "declined", app.orgName);
  revalidatePath("/admin");
  return { ok: true, message: "Application declined." };
}

/* ------------------------------------------------------------ review, then the owner's approval */

/**
 * A volunteer or staff member ticks the checks and recommends approve or decline.
 * The application moves to "Ready for approval" for the owner, or for staff the owner delegated it to.
 * Staff can also send the onboarding details, so the owner only has to press approve.
 */
export async function recommendApplication(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await allowed("reviewApplications");
  if (!me) return { message: READ_ONLY };
  const app = await getApplication(s(form, "applicationId"));
  if (!app || !canSeeApplication(me, app)) return { message: NOT_ASSIGNED };
  if (!undecided(app.status)) return { message: "This application has already been decided." };
  const decision = s(form, "decision");
  if (decision !== "approve" && decision !== "decline") return { message: "Choose approve or decline." };
  const reason = s(form, "reason", 1000);
  if (!reason) return { message: "Say in a sentence or two why, so the owner can decide quickly." };
  const checks = { references: form.get("check_references") === "on", registration: form.get("check_registration") === "on", call: form.get("check_call") === "on" };
  if (decision === "approve" && !checks.call) return { message: "Have a call with them before recommending approval, then tick it off." };

  const withDraft = decision === "approve" && can(me.role, "prepareOnboarding") && form.get("subdomain");
  const draft = withDraft
    ? {
        name: s(form, "name", 200), shortName: s(form, "shortName", 60), countryCode: s(form, "countryCode", 2).toUpperCase(),
        summary: s(form, "summary", 400), template: s(form, "template", 40), subdomain: s(form, "subdomain", 40).toLowerCase(),
        customDomain: s(form, "customDomain", 200).toLowerCase(), currency: s(form, "currency", 3).toUpperCase(),
        mobileMoney: form.getAll("mobileMoney").map(String), payoutDetails: s(form, "payoutDetails", 500),
        interviewNotes: s(form, "interviewNotes"), inviteEmail: s(form, "inviteEmail", 200).toLowerCase(),
      }
    : undefined;
  if (draft && !isValidSubdomain(draft.subdomain)) return { message: "That web address isn't allowed. Use 3 to 40 letters, numbers or single hyphens." };

  if (isDemo) return { ok: true, message: `${DEMO_MSG} In real use this goes to the "Ready for approval" list of the owner and any staff allowed to approve it, and they get an email.` };

  const sb = await createClient();
  const { error } = await sb.from("applications").update({
    status: "awaiting_approval", checks,
    recommendation_decision: decision, recommendation_reason: reason,
    recommendation_by: me.name, recommendation_by_id: me.userId, recommendation_at: new Date().toISOString(),
    ...(draft ? { draft } : {}),
  }).eq("id", app.id);
  if (error) return { message: "Could not save the recommendation." };

  // Let everyone who can decide know something is waiting for them.
  const deciders = (await listTeam({ asServer: true })).filter((t) => canDecide(t, app));
  for (const o of deciders) {
    if (o.email) await sendEmail({
      to: o.email,
      subject: `Ready for your approval: ${app.orgName}`,
      text: `${me.name} recommends ${decision === "approve" ? "approving" : "declining"} ${app.orgName}.\n\n"${reason}"\n\nDecide: ${platformUrl(`/admin/applications/${app.id}`)}`,
    });
  }
  await logAction(actor(me), `recommended ${decision === "approve" ? "approving" : "declining"}`, app.orgName);
  revalidatePath("/admin/applications");
  return { ok: true, message: "Sent for the final decision." };
}

/** The owner sends an application back to review with a question. */
export async function returnApplication(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { me, app } = await decider(s(form, "applicationId"));
  if (!me) return { message: OWNER_ONLY };
  if (!app || app.status !== "awaiting_approval") return { message: "This application isn't waiting for you." };
  const question = s(form, "question", 1000);
  if (!question) return { message: "Write what you'd like checked first." };
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const sb = await createClient();
  const { error } = await sb.from("applications").update({ status: "pending" }).eq("id", app.id);
  if (error) return { message: "Could not send it back." };
  await sb.from("application_notes").insert({ application_id: app.id, author_id: me.userId, author_name: me.name, body: `Sent back: ${question}` });
  await logAction(actor(me), "sent back for more checks", app.orgName);
  revalidatePath("/admin/applications");
  return { ok: true, message: "Sent back to review with your question." };
}

/**
 * Put someone on an application, or take them off it.
 *   kind "volunteer": owner or staff assign a volunteer to research the organization.
 *   kind "approver" : only the owner lets a staff member make the final decision on it.
 */
export async function setAssignment(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const kind = s(form, "kind");
  const userId = s(form, "userId");
  const remove = s(form, "remove") === "1";
  if (kind !== "volunteer" && kind !== "approver") return { message: "Unknown assignment." };
  if (!can(me.role, kind === "approver" ? "delegateApproval" : "assignVolunteers")) {
    return { message: kind === "approver" ? "Only the owner can choose who approves." : READ_ONLY };
  }
  if (!userId) return { message: "Choose a person." };
  const app = await getApplication(s(form, "applicationId"));
  if (!app) return { message: "Application not found." };
  const person = (await listTeam()).find((t) => t.userId === userId);
  if (!person) return { message: "That person isn't on the Givehall team." };
  if (!remove && kind === "volunteer" && person.role !== "volunteer") return { message: "Only volunteers are assigned to research. Staff can already see everything." };
  if (!remove && kind === "approver" && person.role !== "staff") return { message: "Only staff can be given approval. Owners can already approve." };
  if (isDemo) return { ok: true, message: DEMO_MSG };

  const sb = await createClient();
  const { error } = remove
    ? await sb.from("application_assignments").delete().eq("application_id", app.id).eq("user_id", userId).eq("kind", kind)
    : await sb.from("application_assignments").upsert({ application_id: app.id, user_id: userId, kind, assigned_by: me.userId });
  if (error) return { message: "Could not save the assignment." };

  if (!remove) {
    await sendEmail({
      to: person.email,
      subject: kind === "volunteer" ? `New organization to research: ${app.orgName}` : `You can approve ${app.orgName}`,
      text: `${me.name} ${kind === "volunteer" ? "assigned you to research" : "gave you the final decision on"} ${app.orgName}.\n\n${platformUrl(`/admin/applications/${app.id}`)}`,
    });
  }
  const verb = kind === "volunteer" ? (remove ? `took ${person.name} off researching` : `assigned ${person.name} to research`) : (remove ? `took approval of this away from ${person.name}:` : `let ${person.name} approve`);
  await logAction(actor(me), verb, app.orgName);
  revalidatePath(`/admin/applications/${app.id}`);
  return { ok: true, message: remove ? "Removed." : "Assigned. They've been emailed." };
}

const slugify = (name: string) =>
  name.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60);

/**
 * The onboarding interview is done: approve the application, create the
 * organization with the choices you made together, and invite them to sign in.
 */
export async function approveAndOnboard(_prev: ActionState, form: FormData): Promise<ActionState> {
  const { me: admin, app } = await decider(s(form, "applicationId"));
  if (!admin) return { message: OWNER_ONLY };
  if (!app || !undecided(app.status)) return { message: "This application has already been decided." };

  const subdomain = s(form, "subdomain", 40).toLowerCase();
  const inviteEmail = s(form, "inviteEmail", 200).toLowerCase();
  const currency = s(form, "currency", 3).toUpperCase();
  if (!isValidSubdomain(subdomain)) return { message: "That web address isn't allowed. Use 3 to 40 letters, numbers or single hyphens, and avoid reserved words like www or admin." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)) return { message: "Enter the email address to send the invite to." };
  if (!/^[A-Z]{3}$/.test(currency)) return { message: "Choose the currency they will receive donations in." };

  if (isDemo) return { ok: true, message: `${DEMO_MSG} In real use: ${subdomain}.${rootDomain} is reserved and an invite goes to ${inviteEmail}.` };

  const service = createAdminClient();
  const { data: taken } = await service.from("organizations").select("id").eq("subdomain", subdomain).maybeSingle();
  if (taken) return { message: `${subdomain}.${rootDomain} is already taken. Choose another address.` };

  const name = s(form, "name", 200) || app.orgName;
  const { data: org, error: orgError } = await service.from("organizations").insert({
    slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`,
    subdomain,
    custom_domain: s(form, "customDomain", 200).toLowerCase() || null,
    custom_domain_status: s(form, "customDomain") ? "pending" : null,
    name,
    short_name: s(form, "shortName", 60) || name.split(" ")[0],
    country: app.country,
    country_code: s(form, "countryCode", 2).toUpperCase() || "XX",
    city: app.city,
    type: app.orgType,
    founded: Number(app.founded) || null,
    summary: s(form, "summary", 400),
    story: app.mission,
    template: s(form, "template", 40) || "newsprint",
    currency,
    mobile_money: form.getAll("mobileMoney").map(String),
    payout_details: s(form, "payoutDetails", 500) || null,
    interview_notes: s(form, "interviewNotes") || null,
    contact: { email: app.email, phone: app.phone },
    status: "onboarding",
  }).select("id, slug").single();
  if (orgError || !org) return { message: `Could not create the organization: ${orgError?.message ?? "unknown error"}` };

  await service.from("applications")
    .update({ status: "approved", decided_at: new Date().toISOString(), decided_by: admin.userId, org_id: org.id })
    .eq("id", app.id);

  // Create the member's account and a one-time sign-in link (Supabase sends nothing; we email it).
  const acct = await accountWithSignInLink(inviteEmail, "/dashboard");
  if ("error" in acct) return { message: `Organization created, but the invite failed: ${acct.error}` };
  await service.from("org_members").insert({
    org_id: org.id, user_id: acct.userId, role: "main", email: inviteEmail, title: app.role?.slice(0, 60) || null, added_by: admin.userId,
  });
  const url = acct.url;
  const sent = await sendEmail({
    to: inviteEmail,
    subject: `Welcome to Givehall, ${name}`,
    text: `You're approved! ${name} is now a verified member of Givehall.\n\nSign in to your dashboard to add photos, your story and updates:\n${url}\n\nYour website address: https://${subdomain}.${rootDomain}\n\nThis link works once. Next time, sign in at ${platformUrl("/sign-in")} with this email address.`,
    html: `<p>You're approved! <strong>${esc(name)}</strong> is now a verified member of Givehall.</p><p><a href="${url}">Sign in to your dashboard</a> to add photos, your story and updates.</p><p>Your website address: https://${esc(subdomain)}.${esc(rootDomain)}</p><p>This link works once. Next time, sign in at ${platformUrl("/sign-in")} with this email address.</p>`,
  });

  await logAction(actor(admin), "approved and onboarded", name, org.slug, { subdomain, inviteEmail });
  revalidatePath("/admin");
  return { ok: true, message: sent.sent ? `Approved. Invite sent to ${inviteEmail}.` : `Approved, but the invite email could not be sent. Check RESEND_API_KEY.` };
}

/** Make an onboarded organization's website public (shows on the Organizations page). */
export async function setOrgStatus(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  const status = s(form, "status");
  if (!["live", "paused", "onboarding"].includes(status)) return { message: "Unknown status." };
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const sb = await createClient();
  const { error } = await sb.from("organizations").update({ status }).eq("slug", s(form, "slug"));
  if (!error) await logAction(actor(admin), status === "live" ? "published the site of" : status === "paused" ? "paused the site of" : "set to setting up", s(form, "slug"), s(form, "slug"));
  revalidatePath("/admin");
  return error ? { message: "Could not change the status." } : { ok: true, message: `Status set to ${status}.` };
}

/* ------------------------------------------------------------ organization oversight */

/** Edit any organization's details, including fields members can't change. */
export async function editOrgDetails(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  const slug = s(form, "slug");
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const customDomain = s(form, "customDomain", 200).toLowerCase();
  const domainStatus = s(form, "customDomainStatus");
  const { error } = await createAdminClient().from("organizations").update({
    name: s(form, "name", 200),
    short_name: s(form, "shortName", 60),
    city: s(form, "city", 100),
    country: s(form, "country", 100),
    summary: s(form, "summary", 400),
    story: s(form, "story"),
    template: s(form, "template", 40),
    custom_domain: customDomain || null,
    custom_domain_status: customDomain ? (domainStatus === "active" ? "active" : "pending") : null,
    payout_details: s(form, "payoutDetails", 500) || null,
    interview_notes: s(form, "interviewNotes") || null,
    is_pilot: form.get("isPilot") === "on",
  }).eq("slug", slug);
  if (error) return { message: `Could not save: ${error.message}` };
  await logAction(actor(admin), "edited the details of", s(form, "name"), slug);
  revalidatePath(`/admin/organizations/${slug}`);
  return { ok: true, message: "Saved." };
}

/** Hide or show one of an organization's updates on their public website. */
export async function setUpdateHidden(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  const hide = s(form, "hide") === "1";
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const sb = await createClient();
  const { error } = await sb.from("impact_updates")
    .update({ hidden: hide, hidden_reason: hide ? s(form, "reason", 300) || null : null })
    .eq("id", s(form, "updateId"));
  if (error) return { message: "Could not change the update." };
  await logAction(actor(admin), hide ? "hid an update of" : "restored an update of", s(form, "title"), s(form, "slug"));
  revalidatePath(`/admin/organizations/${s(form, "slug")}`);
  return { ok: true, message: hide ? "Hidden from their website." : "Visible again." };
}

/** Give another person at the organization a sign-in, or send a fresh sign-in link. */
export async function inviteOrgAccount(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  const email = s(form, "email", 200).toLowerCase();
  const role = s(form, "role") === "main" ? "main" : "member";
  const title = s(form, "title", 60) || null;
  const slug = s(form, "slug");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { message: "Enter a valid email address." };
  if (isDemo) return { ok: true, message: `${DEMO_MSG} In real use ${email} would get a sign-in link.` };

  const service = createAdminClient();
  const { data: org } = await service.from("organizations").select("id, name").eq("slug", slug).single();
  if (!org) return { message: "Organization not found." };
  const acct = await accountWithSignInLink(email, "/dashboard");
  if ("error" in acct) return { message: `Could not create the sign-in: ${acct.error}` };
  const { data: existing } = await service.from("org_members").select("user_id").eq("org_id", org.id).eq("user_id", acct.userId).maybeSingle();
  const { error } = existing
    ? await service.from("org_members").update({ role, title: title ?? undefined, email }).eq("org_id", org.id).eq("user_id", acct.userId)
    : await service.from("org_members").insert({ org_id: org.id, user_id: acct.userId, role, title, email, added_by: admin.userId });
  if (error) return { message: /at most 5/.test(error.message) ? "This organization already has 5 people. Remove someone first." : `Could not add them: ${error.message}` };
  if (role === "main") await service.from("org_members").update({ role: "member" }).eq("org_id", org.id).neq("user_id", acct.userId);
  await sendEmail({
    to: email,
    subject: `Your sign-in for ${org.name} on Givehall`,
    text: `You can now sign in to ${org.name}'s Givehall dashboard:\n${acct.url}\n\nThis link works once. Next time, sign in at ${platformUrl("/sign-in")} with this email address.`,
  });
  await logAction(actor(admin), `gave a sign-in (${role === "main" ? "main contact" : title ?? "member"}) to ${email} at`, org.name, slug);
  revalidatePath(`/admin/organizations/${slug}`);
  return { ok: true, message: `Sign-in link sent to ${email}.` };
}

export async function removeOrgAccount(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const service = createAdminClient();
  const { data: org } = await service.from("organizations").select("id, name").eq("slug", s(form, "slug")).single();
  if (!org) return { message: "Organization not found." };
  const done = await removeFromOrg(org.id, s(form, "userId"));
  if (done.error) return { message: "Could not remove the sign-in." };
  await logAction(actor(admin), `removed the sign-in of ${s(form, "email")} at`, org.name, s(form, "slug"));
  revalidatePath(`/admin/organizations/${s(form, "slug")}`);
  return { ok: true, message: "Removed and signed out everywhere." };
}

/**
 * Account recovery: after checking who they are, swap a lost or hacked email for a
 * new one. The new person keeps the same title and role; the old account is signed out.
 */
export async function replaceOrgEmail(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  const slug = s(form, "slug");
  const oldUserId = s(form, "userId");
  const email = s(form, "newEmail", 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { message: "Enter the new email address." };
  if (form.get("checked") !== "on") return { message: "Confirm that you checked who they are first." };
  if (isDemo) return { ok: true, message: `${DEMO_MSG} In real use ${s(form, "oldEmail")} would be signed out and ${email} would get a sign-in link.` };

  const service = createAdminClient();
  const { data: org } = await service.from("organizations").select("id, name").eq("slug", slug).single();
  const { data: old } = await service.from("org_members").select("role, title, email").eq("org_id", org?.id).eq("user_id", oldUserId).maybeSingle();
  if (!org || !old) return { message: "That sign-in is no longer on this organization." };
  const acct = await accountWithSignInLink(email, "/dashboard");
  if ("error" in acct) return { message: `Could not create the new sign-in: ${acct.error}` };
  if (acct.userId === oldUserId) return { message: "That's the same email address." };
  // Remove first so the 5-person limit doesn't block the swap.
  const done = await removeFromOrg(org.id, oldUserId);
  if (done.error) return { message: `Could not remove the old sign-in: ${done.error}` };
  const { error } = await service.from("org_members").insert({ org_id: org.id, user_id: acct.userId, role: old.role, title: old.title, email, added_by: admin.userId });
  if (error) return { message: `The old sign-in was removed, but adding the new one failed: ${error.message}. Add ${email} below.` };
  if (old.role === "main") await service.from("org_members").update({ role: "member" }).eq("org_id", org.id).neq("user_id", acct.userId);
  await sendEmail({
    to: email,
    subject: `Your new sign-in for ${org.name} on Givehall`,
    text: `Givehall has moved your sign-in for ${org.name} to this email address.\n\nSign in: ${acct.url}\n\nNext time, sign in at ${platformUrl("/sign-in")} with this email address.`,
  });
  for (const to of await orgEmails(org.id)) {
    if (to !== email) await sendEmail({ to, subject: `Account change at ${org.name} on Givehall`, text: `Givehall replaced the sign-in ${old.email ?? "of one of your people"} with ${email}, after checking who they are. The old email can no longer sign in.` });
  }
  await logAction(actor(admin), `replaced the sign-in ${old.email ?? oldUserId} with ${email} at`, org.name, slug);
  revalidatePath(`/admin/organizations/${slug}`);
  return { ok: true, message: `Done. ${old.email ?? "The old email"} is signed out and ${email} has a sign-in link.` };
}

/** Freeze an organization while a hacked account is checked, or unfreeze it. */
export async function setOrgFrozen(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  const slug = s(form, "slug");
  const freeze = s(form, "freeze") === "1";
  const reason = s(form, "reason", 300);
  if (freeze && !reason) return { message: "Say why, so the organization and the team know." };
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const service = createAdminClient();
  const { data: org, error } = await service.from("organizations")
    .update({ frozen_at: freeze ? new Date().toISOString() : null, frozen_reason: freeze ? reason : null })
    .eq("slug", slug).select("id, name").single();
  if (error || !org) return { message: "Could not change it." };
  await logAction(actor(admin), freeze ? `froze (${reason})` : "unfroze", org.name, slug);
  revalidatePath(`/admin/organizations/${slug}`);
  return { ok: true, message: freeze ? "Frozen. They can sign in and look, but can't change anything." : "Unfrozen." };
}

/** Cancel a requested payout change, or apply it now after checking with the organization. */
export async function decidePayoutChange(_prev: ActionState, form: FormData): Promise<ActionState> {
  const admin = await editor();
  if (!admin) return { message: READ_ONLY };
  const slug = s(form, "slug");
  const apply = s(form, "apply") === "1";
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const service = createAdminClient();
  const { data: org } = await service.from("organizations").select("id, name, payout_pending").eq("slug", slug).single();
  if (!org?.payout_pending) return { message: "There's no pending change." };
  const { error } = await service.from("organizations")
    .update({ ...(apply ? { payout_details: org.payout_pending } : {}), payout_pending: null, payout_pending_at: null, payout_pending_by: null })
    .eq("id", org.id);
  if (error) return { message: "Could not change it." };
  await logAction(actor(admin), apply ? "applied the requested payout change for" : "cancelled the requested payout change for", org.name, slug);
  revalidatePath(`/admin/organizations/${slug}`);
  return { ok: true, message: apply ? "Applied. The new payout account is in use." : "Cancelled. The payout account stays as it was." };
}

/* ------------------------------------------------------------ Givehall team */

export async function inviteTeammate(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  if (me.role !== "owner") return { message: "Only owners can add people to the Givehall team." };
  const email = s(form, "email", 200).toLowerCase();
  const name = s(form, "name", 100);
  const role = s(form, "role");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name) return { message: "Enter their name and email address." };
  if (!["owner", "staff", "volunteer"].includes(role)) return { message: "Choose a role." };
  if (isDemo) return { ok: true, message: `${DEMO_MSG} In real use ${name} would get a sign-in link as ${roleLabel[role as AdminRole].toLowerCase()}.` };

  const service = createAdminClient();
  const acct = await accountWithSignInLink(email, "/admin");
  if ("error" in acct) return { message: `Could not create the account: ${acct.error}` };
  const { error } = await service.from("admins").upsert({ user_id: acct.userId, role, name, email });
  if (error) return { message: "Could not add them to the team." };
  const url = acct.url;
  await sendEmail({ to: email, subject: "You've been added to the Givehall team", text: `${me.name} added you to the Givehall team as ${roleLabel[role as AdminRole].toLowerCase()}.\n\nSign in: ${url}` });
  await logAction(actor(me), `added ${name} as ${roleLabel[role as AdminRole].toLowerCase()} to`, "Givehall team");
  revalidatePath("/admin/team");
  return { ok: true, message: `${name} was added and emailed a sign-in link.` };
}

export async function changeTeammate(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  if (me.role !== "owner") return { message: "Only owners can change roles." };
  const userId = s(form, "userId");
  const role = s(form, "role");
  if (userId === me.userId) return { message: "You can't change or remove your own access. Ask another owner." };
  if (!["owner", "staff", "volunteer", "remove"].includes(role)) return { message: "Choose a role." };
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const sb = await createClient();
  const { error } = role === "remove"
    ? await sb.from("admins").delete().eq("user_id", userId)
    : await sb.from("admins").update({ role }).eq("user_id", userId);
  if (error) return { message: "Could not change their access." };
  await logAction(actor(me), role === "remove" ? `removed ${s(form, "name")} from` : `made ${s(form, "name")} ${roleLabel[role as AdminRole].toLowerCase()} in`, "Givehall team");
  revalidatePath("/admin/team");
  return { ok: true, message: role === "remove" ? "Removed from the team." : "Role updated." };
}
