// SAMPLE DATA for demo mode and the preview. Nothing here is real.
import type { Application, AuditEntry, Donation, OrgAccount, OrgPrivate, Ranked, TeamMember, VisitDay } from "@/lib/types";
import { getOrganization } from "@/data/organizations";

export const sampleApplications: Application[] = [
  {
    id: "app-1042",
    createdAt: "2026-12-04T09:12:00Z",
    status: "pending",
    volunteers: ["t4"],
    orgName: "Amani Women's Tailoring Collective",
    country: "Tanzania",
    city: "Arusha",
    orgType: "Community group",
    founded: "2020",
    registration: "",
    mission:
      "We train young mothers to sew and sell school uniforms, so they can earn an income while caring for their children. Twenty-two women have finished the course so far.",
    references: "Pastor at the local church, and the head teacher of the primary school that buys our uniforms (numbers on request).",
    links: "Facebook page and a WhatsApp group for customers",
    preferredSubdomain: "amani",
    contactName: "Applicant name",
    role: "Founder",
    email: "applicant@example.org",
    phone: "+255 700 000 000",
    needs: ["A website", "Receiving donations"],
    heard: "A friend in Kisumu",
    notes: [],
  },
  {
    id: "app-1041",
    createdAt: "2026-12-02T15:40:00Z",
    orgName: "Bright Futures Children's Home",
    country: "Uganda",
    city: "Jinja",
    orgType: "Children's home",
    founded: "2014",
    registration: "Registered NGO (number provided)",
    mission:
      "A home for 30 children who have lost their parents, with schooling, meals and care. We also support relatives who take children back into their families.",
    references: "District probation office; partner school",
    links: "Old website that no longer loads",
    preferredSubdomain: "brightfutures",
    ownDomain: "brightfutureshome.example",
    contactName: "Applicant name",
    role: "Director",
    email: "director@example.org",
    phone: "+256 700 000 000",
    needs: ["A website", "Sharing photo updates", "Receiving donations"],
    status: "awaiting_approval",
    notes: [
      { id: "n1", at: "2026-12-03T10:00:00Z", author: "Volunteer", body: "Registration number checks out with the NGO bureau. Call booked for Monday." },
      { id: "n1b", at: "2026-12-04T16:10:00Z", author: "Team member", body: "Video call with the director and the house mother. Saw the children's school records (no photos taken). Recommend approving." },
    ],
    volunteers: ["t4"],
    approvers: ["t2"],
    checks: { references: true, registration: true, call: true },
    recommendation: { decision: "approve", by: "Team member", at: "2026-12-04T16:12:00Z", reason: "Registered, references confirmed, strong call. Wants donations switched on soon." },
    draft: {
      name: "Bright Futures Children's Home", shortName: "Bright Futures", countryCode: "UG", template: "newsprint",
      summary: "A home for 30 children who have lost their parents, with schooling, meals and care.",
      subdomain: "brightfutures", customDomain: "brightfutureshome.example", currency: "UGX",
      mobileMoney: ["MTN Mobile Money", "Airtel Money"], payoutDetails: "MTN MoMo merchant account in the home's registered name",
      interviewNotes: "Call on 4 Dec with the director and house mother.", inviteEmail: "director@example.org",
    },
  },
  {
    id: "app-1039",
    createdAt: "2026-11-27T08:05:00Z",
    status: "declined",
    orgName: "Quick Cash Help Fund",
    country: "Unknown",
    city: "Not given",
    orgType: "Other",
    mission: "Send us money and we help people.",
    contactName: "Applicant name",
    email: "someone@example.com",
    phone: "+000",
    needs: ["Receiving donations"],
    decidedAt: "2026-11-28T12:00:00Z",
    notes: [{ id: "n2", at: "2026-11-28T11:58:00Z", author: "You", body: "No references, no details of the work. Declined." }],
  },
  {
    id: "app-1031",
    createdAt: "2026-11-21T11:00:00Z",
    status: "approved",
    orgName: "Tumaini Reading Corner",
    country: "Kenya",
    city: "Kisumu",
    orgType: "School or library",
    founded: "2019",
    mission: "An after-school library for neighbourhood children.",
    contactName: "Applicant name",
    email: "tumaini@example.org",
    phone: "+254 700 000 000",
    needs: ["A website", "Sharing photo updates"],
    decidedAt: "2026-11-24T09:00:00Z",
    orgSlug: "tumaini-reading-corner",
    notes: [{ id: "n3", at: "2026-11-24T08:50:00Z", author: "You", body: "Video call with two volunteers. Visited by a local verifier. Approved." }],
  },
];

// Deterministic pseudo-random numbers, so sample charts look the same on every load.
function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const giftSizes: Record<string, number[]> = {
  UGX: [10000, 20000, 50000, 100000, 200000],
  KES: [200, 500, 1000, 2500, 5000],
  GHS: [20, 50, 100, 250, 500],
  USD: [5, 10, 25, 50, 100],
};

const projectsFor: Record<string, string[]> = {
  "uganda-pilot": ["School lunches", "Health outreach", "Where most needed"],
  "tumaini-reading-corner": ["New books", "Saturday story hour", "Where most needed"],
  "nkabom-girls-fund": ["Term fees", "Uniforms and books", "Exam fees"],
};

const providersFor: Record<string, string[]> = {
  UGX: ["MTN Mobile Money", "Airtel Money", "Card"],
  KES: ["M-Pesa", "Airtel Money", "Card"],
  GHS: ["MTN Mobile Money", "Telecel Cash", "Card"],
  USD: ["Card"],
};

const months = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

export function sampleDonations(slug: string): Donation[] {
  const org = getOrganization(slug);
  if (!org) return [];
  const r = rng(slug);
  const sizes = giftSizes[org.currency];
  const projects = projectsFor[slug] ?? ["Where most needed"];
  const providers = providersFor[org.currency];
  const out: Donation[] = [];
  let n = 0;
  months.forEach((m, mi) => {
    const count = 6 + Math.floor(r() * 6) + mi * 3; // growing month by month
    const lastDay = m === "2026-12" ? 4 : 28;
    for (let i = 0; i < count; i++) {
      n++;
      const anon = r() < 0.4;
      out.push({
        id: `${slug}-${n}`,
        date: `${m}-${String(1 + Math.floor(r() * lastDay)).padStart(2, "0")}`,
        amount: sizes[Math.min(sizes.length - 1, Math.floor(r() * r() * sizes.length * 1.4))],
        provider: providers[Math.floor(r() * (r() < 0.8 ? 2 : providers.length))],
        project: projects[Math.floor(r() * projects.length)],
        donor: anon ? "Anonymous" : `Supporter ${1000 + n}`,
        email: anon ? undefined : `supporter${1000 + n}@example.com`,
        recurring: r() < 0.2,
      });
    }
  });
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function sampleVisits(slug: string): { days: VisitDay[]; sources: Ranked[]; countries: Ranked[] } {
  const r = rng(slug + "visits");
  const days: VisitDay[] = [];
  const start = Date.UTC(2026, 10, 5); // 30 days to 4 Dec 2026
  for (let i = 0; i < 30; i++) {
    const d = new Date(start + i * 86400000);
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    const base = 40 + i * 2.2 + (weekend ? -12 : 0);
    const spike = i === 18 ? 90 : 0; // a shared update on WhatsApp
    const visitors = Math.round(base + r() * 25 + spike);
    days.push({ date: d.toISOString().slice(0, 10), visitors, views: Math.round(visitors * (1.4 + r() * 0.5)) });
  }
  const total = days.reduce((s, d) => s + d.visitors, 0);
  const split = (labels: string[], weights: number[]) =>
    labels.map((label, i) => ({ label, value: Math.round((total * weights[i]) / weights.reduce((a, b) => a + b, 0)) }));
  const org = getOrganization(slug);
  return {
    days,
    sources: split(["WhatsApp", "Facebook", "Typed the address", "Google search", "Givehall directory"], [38, 22, 17, 13, 10]),
    countries: split([org?.country ?? "Home country", "United States", "United Kingdom", "Other"], [61, 17, 9, 13]),
  };
}

/* ---------- Givehall team, member accounts, private details and activity (sample) ---------- */

export const sampleTeam: TeamMember[] = [
  { userId: "demo-admin", name: "You", email: "you@givehall.example", role: "owner", since: "2026-11-01" },
  { userId: "t2", name: "Team member", email: "staff@givehall.example", role: "staff", since: "2026-11-18" },
  { userId: "t3", name: "Second volunteer", email: "volunteer2@givehall.example", role: "volunteer", since: "2026-12-01", invited: true },
  { userId: "t4", name: "Volunteer", email: "volunteer@givehall.example", role: "volunteer", since: "2026-12-02" },
];

export const sampleOrgAccounts: Record<string, OrgAccount[]> = {
  "uganda-pilot": [{ userId: "m1", email: "director@pilot.example", role: "main", title: "Director", invited: true }],
  "tumaini-reading-corner": [
    { userId: "m2", email: "team@member.example", role: "main", title: "President", lastSignIn: "2026-12-04T17:20:00Z" },
    { userId: "m3", email: "volunteer@member.example", role: "member", title: "Secretary", lastSignIn: "2026-11-30T09:02:00Z" },
  ],
  "nkabom-girls-fund": [{ userId: "m4", email: "coordinator@nkabom.example", role: "main", title: "Coordinator", lastSignIn: "2026-12-02T12:45:00Z" }],
};

export const sampleOrgPrivate: Record<string, OrgPrivate> = {
  "uganda-pilot": {
    status: "onboarding",
    payoutDetails: "MTN MoMo merchant code to be confirmed",
    interviewNotes: "Pilot partner. Building the first template together. Real name and photos to come.",
    hiddenUpdates: [],
  },
  "tumaini-reading-corner": {
    status: "live",
    payoutDetails: "M-Pesa paybill (registered to the library's committee)",
    interviewNotes: "Video call with two volunteers; local verifier visited on 22 Nov. Strong community references.",
    applicationId: "app-1031",
    hiddenUpdates: [],
  },
  "nkabom-girls-fund": {
    status: "live",
    payoutDetails: "MTN MoMo merchant account in the fund's name",
    interviewNotes: "Spoke with the coordinator and one parent. Fee receipts seen for three students.",
    hiddenUpdates: [],
  },
};

export const sampleAudit: AuditEntry[] = [
  { id: "a10", at: "2026-12-04T16:12:00Z", actor: "Team member", action: "recommended approving", target: "Bright Futures Children's Home" },
  { id: "a9", at: "2026-12-04T16:10:00Z", actor: "Team member", action: "added a note to", target: "Bright Futures Children's Home" },
  { id: "a8", at: "2026-12-03T10:00:00Z", actor: "Volunteer", action: "added a note to", target: "Bright Futures Children's Home" },
  { id: "a7", at: "2026-12-02T09:30:00Z", actor: "You", action: "published the site of", target: "Nkabom Girls' Education Fund", orgSlug: "nkabom-girls-fund" },
  { id: "a6", at: "2026-12-01T14:05:00Z", actor: "You", action: "approved and onboarded", target: "Nkabom Girls' Education Fund", orgSlug: "nkabom-girls-fund" },
  { id: "a5", at: "2026-12-01T11:00:00Z", actor: "You", action: "added Second volunteer as volunteer to", target: "Givehall team" },
  { id: "a5b", at: "2026-12-04T09:20:00Z", actor: "Team member", action: "assigned Volunteer to research", target: "Amani Women's Tailoring Collective" },
  { id: "a5c", at: "2026-12-04T16:20:00Z", actor: "You", action: "let Team member approve", target: "Bright Futures Children's Home" },
  { id: "a4", at: "2026-11-28T12:00:00Z", actor: "You", action: "declined", target: "Quick Cash Help Fund" },
  { id: "a3", at: "2026-11-25T08:40:00Z", actor: "Team member", action: "edited the details of", target: "Tumaini Reading Corner", orgSlug: "tumaini-reading-corner" },
  { id: "a2", at: "2026-11-24T09:00:00Z", actor: "You", action: "approved and onboarded", target: "Tumaini Reading Corner", orgSlug: "tumaini-reading-corner" },
  { id: "a1", at: "2026-11-20T15:00:00Z", actor: "You", action: "approved and onboarded", target: "Uganda Pilot Partner", orgSlug: "uganda-pilot" },
];
