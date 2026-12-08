import "server-only";
// Data access for the member dashboard and admin area.
// Demo mode (no Supabase keys) returns the sample data in data/mock.ts.

import { isDemo } from "@/lib/env";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { getOrganization, organizations, type Organization } from "@/data/organizations";
import { samplePosts } from "@/data/blog";
import { sampleApplications, sampleAudit, sampleDonations, sampleOrgAccounts, sampleOrgPrivate, sampleTeam, sampleVisits } from "@/data/mock";
import type { AdminRole, Application, BlogPost, AuditEntry, Donation, OrgAccount, OrgPrivate, OrgSecurity, Ranked, TeamMember, VisitDay } from "@/lib/types";

/* ------------------------------------------------------------ organizations */

type OrgRow = {
  slug: string; subdomain: string; custom_domain: string | null; custom_domain_status: "pending" | "active" | null;
  name: string; short_name: string; country: string; country_code: string; city: string; type: string;
  focus: string[]; founded: number | null; summary: string; story: string; template: string; currency: string;
  mobile_money: string[]; contact: Organization["contact"]; is_pilot: boolean; verified_on: string;
};

function fromRow(r: OrgRow, updates: Organization["updates"] = []): Organization {
  return {
    slug: r.slug,
    subdomain: r.subdomain,
    customDomain: r.custom_domain ? { host: r.custom_domain, status: r.custom_domain_status ?? "pending" } : undefined,
    name: r.name,
    shortName: r.short_name,
    country: r.country,
    countryCode: r.country_code,
    city: r.city,
    type: r.type as Organization["type"],
    focus: r.focus,
    founded: r.founded ?? undefined,
    summary: r.summary,
    story: r.story,
    template: r.template as Organization["template"],
    currency: r.currency as Organization["currency"],
    mobileMoney: r.mobile_money,
    contact: r.contact,
    isPilot: r.is_pilot,
    verifiedOn: r.verified_on,
    sample: false,
    scene: "community",
    updates,
  };
}

export async function getOrg(slug: string): Promise<Organization | null> {
  if (isDemo) return getOrganization(slug) ?? null;
  const sb = await createClient();
  const { data } = await sb.from("organizations").select("*, impact_updates(id, date, title, body, photo_path, hidden)").eq("slug", slug).maybeSingle();
  if (!data) return null;
  const updates = ((data.impact_updates ?? []) as { id: string; date: string; title: string; body: string; hidden: boolean }[])
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  return fromRow(data as OrgRow, updates);
}

export async function listOrgs(): Promise<(Organization & { status: string })[]> {
  if (isDemo) return organizations.map((o) => ({ ...o, status: o.isPilot ? "onboarding" : "live" }));
  const sb = await createClient();
  const { data } = await sb.from("organizations").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((r) => ({ ...fromRow(r as OrgRow), status: (r as { status: string }).status }));
}

/* ------------------------------------------------------------ public pages and member websites */
// What the public sees: in demo mode the sample organizations, otherwise live organizations
// from the database (row-level security only returns live ones to visitors).

const PUBLIC_COLUMNS = "*, impact_updates(id, date, title, body, photo_path, hidden)";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const publicFromRow = (r: any) =>
  fromRow(r as OrgRow, ((r.impact_updates ?? []) as { id: string; date: string; title: string; body: string; hidden: boolean }[])
    .filter((u) => !u.hidden)
    .sort((a, b) => (a.date < b.date ? 1 : -1)));

export async function listPublicOrgs(): Promise<Organization[]> {
  if (isDemo) return organizations;
  const sb = await createClient();
  const { data } = await sb.from("organizations").select(PUBLIC_COLUMNS).eq("status", "live").order("verified_on", { ascending: false });
  return (data ?? []).map(publicFromRow);
}

export async function getPublicOrg(slug: string): Promise<Organization | null> {
  if (isDemo) return getOrganization(slug) ?? null;
  const sb = await createClient();
  const { data } = await sb.from("organizations").select(PUBLIC_COLUMNS).eq("slug", slug).eq("status", "live").maybeSingle();
  return data ? publicFromRow(data) : null;
}

/** For member websites: `key` is a subdomain, a slug, or (when it has a dot) the organization's own domain. */
export async function getSiteOrg(key: string): Promise<Organization | null> {
  const k = decodeURIComponent(key).toLowerCase();
  if (!/^[a-z0-9][a-z0-9.-]{0,252}$/.test(k)) return null;
  if (isDemo) {
    return organizations.find((o) => o.subdomain === k || o.slug === k || (o.customDomain?.status === "active" && o.customDomain.host === k)) ?? null;
  }
  const sb = await createClient();
  const q = sb.from("organizations").select(PUBLIC_COLUMNS).eq("status", "live");
  const { data } = k.includes(".")
    ? await q.eq("custom_domain", k).eq("custom_domain_status", "active").maybeSingle()
    : await q.or(`subdomain.eq.${k},slug.eq.${k}`).limit(1).maybeSingle();
  return data ? publicFromRow(data) : null;
}

/**
 * A site that isn't public yet, for its own members and the Givehall team (row level
 * security decides who can read it). Returns null for everyone else.
 */
export async function getSitePreview(key: string): Promise<Organization | null> {
  const k = decodeURIComponent(key).toLowerCase();
  if (isDemo || !/^[a-z0-9-]{1,80}$/.test(k)) return null;
  const sb = await createClient();
  const { data } = await sb.from("organizations").select(PUBLIC_COLUMNS).or(`subdomain.eq.${k},slug.eq.${k}`).limit(1).maybeSingle();
  return data ? publicFromRow(data) : null;
}

/* ------------------------------------------------------------ applications */

export async function listApplications(): Promise<Application[]> {
  if (isDemo) return sampleApplications;
  const sb = await createClient();
  const { data } = await sb
    .from("applications")
    .select("*, application_notes(id, created_at, author_name, body), application_assignments(user_id, kind), organizations(slug)")
    .order("created_at", { ascending: false });
  return (data ?? []).map(appFromRow);
}

export async function getApplication(id: string): Promise<Application | null> {
  if (isDemo) return sampleApplications.find((a) => a.id === id) ?? null;
  const sb = await createClient();
  const { data } = await sb
    .from("applications")
    .select("*, application_notes(id, created_at, author_name, body), application_assignments(user_id, kind), organizations(slug)")
    .eq("id", id)
    .maybeSingle();
  return data ? appFromRow(data) : null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function appFromRow(r: any): Application {
  return {
    id: r.id,
    createdAt: r.created_at,
    status: r.status,
    orgName: r.org_name,
    country: r.country,
    city: r.city,
    orgType: r.org_type,
    founded: r.founded ?? undefined,
    registration: r.registration ?? undefined,
    mission: r.mission,
    references: r.references_text ?? undefined,
    links: r.links ?? undefined,
    preferredSubdomain: r.preferred_subdomain ?? undefined,
    ownDomain: r.own_domain ?? undefined,
    contactName: r.contact_name,
    role: r.role ?? undefined,
    email: r.email,
    phone: r.phone,
    needs: r.needs ?? [],
    heard: r.heard ?? undefined,
    decidedAt: r.decided_at ?? undefined,
    orgSlug: r.organizations?.slug ?? undefined,
    checks: r.checks ?? undefined,
    recommendation: r.recommendation_decision
      ? { decision: r.recommendation_decision, by: r.recommendation_by ?? "Team member", at: r.recommendation_at, reason: r.recommendation_reason ?? "" }
      : undefined,
    draft: r.draft ?? undefined,
    volunteers: (r.application_assignments ?? []).filter((x: { kind: string }) => x.kind === "volunteer").map((x: { user_id: string }) => x.user_id),
    approvers: (r.application_assignments ?? []).filter((x: { kind: string }) => x.kind === "approver").map((x: { user_id: string }) => x.user_id),
    notes: (r.application_notes ?? [])
      .map((n: { id: string; created_at: string; author_name: string; body: string }) => ({ id: n.id, at: n.created_at, author: n.author_name, body: n.body }))
      .sort((a: { at: string }, b: { at: string }) => (a.at < b.at ? -1 : 1)),
  };
}

/* ------------------------------------------------------------ donations & visits */

export async function getDonations(org: Organization): Promise<Donation[]> {
  if (isDemo) return sampleDonations(org.slug);
  const sb = await createClient();
  const { data: o } = await sb.from("organizations").select("id").eq("slug", org.slug).single();
  const { data } = await sb
    .from("donations")
    .select("id, created_at, amount_minor, provider, project, donor_name, donor_email, anonymous, recurring")
    .eq("org_id", o?.id)
    .eq("status", "succeeded")
    .order("created_at", { ascending: false })
    .limit(5000);
  return (data ?? []).map((d) => ({
    id: d.id,
    date: String(d.created_at).slice(0, 10),
    amount: Number(d.amount_minor) / 100,
    provider: d.provider,
    project: d.project,
    donor: d.anonymous || !d.donor_name ? "Anonymous" : d.donor_name,
    email: d.anonymous ? undefined : (d.donor_email ?? undefined),
    recurring: d.recurring,
  }));
}

export async function getVisits(org: Organization): Promise<{ days: VisitDay[]; sources: Ranked[]; countries: Ranked[] }> {
  if (isDemo) return sampleVisits(org.slug);
  const sb = await createClient();
  const { data: o } = await sb.from("organizations").select("id").eq("slug", org.slug).single();
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const [{ data: daily }, { data: views }] = await Promise.all([
    sb.from("visits_daily").select("day, views, visitors").eq("org_id", o?.id).gte("day", since.slice(0, 10)).order("day"),
    sb.from("page_views").select("source, country").eq("org_id", o?.id).gte("created_at", since).limit(20000),
  ]);
  const count = (key: "source" | "country") => {
    const m = new Map<string, number>();
    for (const v of views ?? []) m.set(v[key] ?? "Other", (m.get(v[key] ?? "Other") ?? 0) + 1);
    return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  };
  return {
    days: (daily ?? []).map((d) => ({ date: d.day, views: Number(d.views), visitors: Number(d.visitors) })),
    sources: count("source"),
    countries: count("country"),
  };
}

/* ------------------------------------------------------------ admin oversight */

/** Private details of an organization that only the Givehall team sees. */
export async function getOrgPrivate(slug: string): Promise<OrgPrivate | null> {
  if (isDemo) return sampleOrgPrivate[slug] ?? { status: "live", hiddenUpdates: [] };
  const sb = await createClient();
  const { data } = await sb
    .from("organizations")
    .select("status, payout_details, interview_notes, frozen_at, frozen_reason, payout_pending, payout_pending_at, applications(id), impact_updates(title, hidden)")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;
  return {
    status: data.status,
    payoutDetails: data.payout_details ?? undefined,
    frozenAt: data.frozen_at ?? undefined,
    frozenReason: data.frozen_reason ?? undefined,
    payoutPending: data.payout_pending ?? undefined,
    payoutPendingAt: data.payout_pending_at ?? undefined,
    interviewNotes: data.interview_notes ?? undefined,
    applicationId: (data.applications as { id: string }[] | null)?.[0]?.id,
    hiddenUpdates: ((data.impact_updates ?? []) as { title: string; hidden: boolean }[]).filter((u) => u.hidden).map((u) => u.title),
  };
}

/** Who can sign in to an organization's dashboard. */
export async function getOrgAccounts(slug: string): Promise<OrgAccount[]> {
  if (isDemo) return sampleOrgAccounts[slug] ?? [];
  const { createAdminClient } = await import("@/lib/supabase/server");
  const sb = await createClient();
  const { data: org } = await sb.from("organizations").select("id").eq("slug", slug).single();
  const { data: rows } = await sb.from("org_members").select("user_id, role, title, email").eq("org_id", org?.id).order("created_at");
  // Emails and last sign-in live in Supabase Auth; read them with the service key (admins only reach this).
  const service = createAdminClient();
  return Promise.all(
    (rows ?? []).map(async (r) => {
      const { data } = await service.auth.admin.getUserById(r.user_id);
      return {
        userId: r.user_id,
        role: r.role,
        title: r.title ?? undefined,
        email: data.user?.email ?? r.email ?? "unknown",
        lastSignIn: data.user?.last_sign_in_at ?? undefined,
        invited: !data.user?.last_sign_in_at,
      };
    }),
  );
}

/** The people who sign in for an organization, as its own members see them. */
export async function getOrgPeople(slug: string): Promise<OrgAccount[]> {
  if (isDemo) return sampleOrgAccounts[slug] ?? [];
  const sb = await createClient();
  const { data: org } = await sb.from("organizations").select("id").eq("slug", slug).single();
  const { data } = await sb.from("org_members").select("user_id, role, title, email").eq("org_id", org?.id).order("created_at");
  return (data ?? []).map((r) => ({ userId: r.user_id, role: r.role, title: r.title ?? undefined, email: r.email ?? "" }));
}

/** Freeze and payout details for an organization's own dashboard. */
export async function getOrgSecurity(slug: string): Promise<OrgSecurity> {
  if (isDemo) return { payoutDetails: sampleOrgPrivate[slug]?.payoutDetails };
  const sb = await createClient();
  const { data } = await sb.from("organizations")
    .select("frozen_at, frozen_reason, payout_details, payout_pending, payout_pending_at").eq("slug", slug).maybeSingle();
  return {
    frozenAt: data?.frozen_at ?? undefined,
    frozenReason: data?.frozen_reason ?? undefined,
    payoutDetails: data?.payout_details ?? undefined,
    payoutPending: data?.payout_pending ?? undefined,
    payoutPendingAt: data?.payout_pending_at ?? undefined,
  };
}

/** asServer: read the whole team even when the signed-in person (a volunteer) can only see themselves. */
export async function listTeam(opts: { asServer?: boolean } = {}): Promise<TeamMember[]> {
  if (isDemo) return sampleTeam;
  const sb = opts.asServer ? createAdminClient() : await createClient();
  const { data } = await sb.from("admins").select("user_id, role, name, email, created_at").order("created_at");
  return (data ?? []).map((a) => ({
    userId: a.user_id,
    role: a.role as AdminRole,
    name: a.name ?? a.email ?? "Team member",
    email: a.email ?? "",
    since: String(a.created_at).slice(0, 10),
  }));
}

export async function getAudit(opts: { orgSlug?: string; limit?: number } = {}): Promise<AuditEntry[]> {
  const limit = opts.limit ?? 50;
  if (isDemo) return [...sampleAudit].sort((a, b) => (a.at < b.at ? 1 : -1)).filter((a) => !opts.orgSlug || a.orgSlug === opts.orgSlug).slice(0, limit);
  const sb = await createClient();
  let q = sb.from("admin_audit").select("id, at, actor_name, action, target, organizations(slug)").order("at", { ascending: false }).limit(limit);
  if (opts.orgSlug) {
    const { data: org } = await sb.from("organizations").select("id").eq("slug", opts.orgSlug).single();
    q = q.eq("org_id", org?.id);
  }
  const { data } = await q;
  return (data ?? []).map((a) => ({
    id: String(a.id),
    at: a.at,
    actor: a.actor_name,
    action: a.action,
    target: a.target ?? undefined,
    orgSlug: (a.organizations as unknown as { slug: string } | null)?.slug,
  }));
}

/** Records an admin action in the activity log. */
export async function logAction(actor: { userId: string; name: string }, action: string, target?: string, orgSlug?: string, details: Record<string, unknown> = {}) {
  if (isDemo) return;
  const sb = await createClient();
  let org_id: string | null = null;
  if (orgSlug) org_id = (await sb.from("organizations").select("id").eq("slug", orgSlug).single()).data?.id ?? null;
  await sb.from("admin_audit").insert({ actor_id: actor.userId, actor_name: actor.name, action, target, org_id, details });
}

/* ------------------------------------------------------------ blog */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const postFromRow = (r: any): BlogPost => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt ?? "",
  body: r.body ?? "",
  coverScene: r.cover_scene ?? "community",
  authorName: r.author_name ?? "The Givehall team",
  status: r.status,
  publishedAt: r.published_at ?? undefined,
  updatedAt: r.updated_at ?? undefined,
});

/** Published posts, newest first. With all: drafts too (the team only; row level security decides). */
export async function listPosts(opts: { all?: boolean } = {}): Promise<BlogPost[]> {
  if (isDemo) return samplePosts;
  const sb = await createClient();
  let q = sb.from("blog_posts").select("*").order("published_at", { ascending: false, nullsFirst: true });
  if (!opts.all) q = q.eq("status", "published").lte("published_at", new Date().toISOString());
  const { data } = await q;
  return (data ?? []).map(postFromRow);
}

export async function getPost(slug: string, opts: { all?: boolean } = {}): Promise<BlogPost | null> {
  if (isDemo) return samplePosts.find((p) => p.slug === slug) ?? null;
  if (!/^[a-z0-9-]{3,90}$/.test(slug)) return null;
  const sb = await createClient();
  let q = sb.from("blog_posts").select("*").eq("slug", slug);
  if (!opts.all) q = q.eq("status", "published");
  const { data } = await q.maybeSingle();
  return data ? postFromRow(data) : null;
}

export async function getPostById(id: string): Promise<BlogPost | null> {
  if (isDemo) return samplePosts.find((p) => p.id === id) ?? null;
  const sb = await createClient();
  const { data } = await sb.from("blog_posts").select("*").eq("id", id).maybeSingle();
  return data ? postFromRow(data) : null;
}
