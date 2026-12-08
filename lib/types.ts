export type ApplicationStatus = "pending" | "awaiting_approval" | "approved" | "declined";

export type Application = {
  id: string;
  createdAt: string; // ISO
  status: ApplicationStatus;
  orgName: string;
  country: string;
  city: string;
  orgType: string;
  founded?: string;
  registration?: string;
  mission: string;
  references?: string;
  links?: string;
  preferredSubdomain?: string;
  ownDomain?: string;
  contactName: string;
  role?: string;
  email: string;
  phone: string;
  needs: string[];
  heard?: string;
  decidedAt?: string;
  /** Set once onboarding created the organization. */
  orgSlug?: string;
  notes: { id: string; at: string; author: string; body: string }[];
  /** Volunteers researching this organization (user ids). Only they and staff can see it. */
  volunteers?: string[];
  /** Staff the owner has allowed to give the final yes or no on this one (user ids). */
  approvers?: string[];
  /** Checks done during research. */
  checks?: { references?: boolean; registration?: boolean; call?: boolean };
  /** A volunteer's or staff member's recommendation, waiting for whoever can decide. */
  recommendation?: { decision: "approve" | "decline"; by: string; at: string; reason?: string };
  /** Onboarding details prepared by staff, used when the owner gives final approval. */
  draft?: Partial<Record<"name" | "shortName" | "countryCode" | "summary" | "template" | "subdomain" | "customDomain" | "currency" | "payoutDetails" | "interviewNotes" | "inviteEmail", string>> & { mobileMoney?: string[] };
};

export type Donation = {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number; // in the organization's currency, whole units
  provider: string;
  project: string;
  donor: string; // "Anonymous" when the donor chose that
  email?: string;
  recurring: boolean;
};

export type VisitDay = { date: string; views: number; visitors: number };
export type Ranked = { label: string; value: number };

export type AdminRole = "owner" | "staff" | "volunteer";
export type TeamMember = { userId: string; name: string; email: string; role: AdminRole; since: string; invited?: boolean };
export type OrgAccount = { userId: string; email: string; role: "main" | "member"; title?: string; lastSignIn?: string; invited?: boolean };
/** Account safety details an organization's own people see. */
export type OrgSecurity = { frozenAt?: string; frozenReason?: string; payoutDetails?: string; payoutPending?: string; payoutPendingAt?: string };
export const PAYOUT_HOLD_HOURS = 48;
export const MAX_ORG_PEOPLE = 5;
export const orgTitles = ["President", "Vice president", "Secretary", "Treasurer", "Director", "Coordinator", "Board member", "Volunteer"];
export type AuditEntry = { id: string; at: string; actor: string; action: string; target?: string; orgSlug?: string };
/** Private details only the Givehall team sees. */
export type OrgPrivate = OrgSecurity & { status: "onboarding" | "live" | "paused"; interviewNotes?: string; applicationId?: string; hiddenUpdates: string[] };

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Plain text. Blank lines separate paragraphs; "## " starts a heading; "- " starts a list item; "> " a quote. */
  body: string;
  coverScene: string;
  authorName: string;
  status: "draft" | "published";
  publishedAt?: string;
  updatedAt?: string;
  sample?: boolean;
};
