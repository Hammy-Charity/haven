import type { AdminRole, Application } from "@/lib/types";

/**
 * What each Givehall team role may do. Organizations are not on the team: they sign in to
 * their own dashboard. The database enforces the same rules
 * (supabase/migrations/0003_roles_and_assignments.sql), so they hold outside this app too.
 */
const rules = {
  /** Add notes, tick checks and recommend approve or decline (volunteers: only where assigned). */
  reviewApplications: ["owner", "staff", "volunteer"],
  /** Prepare the onboarding details (web address, template, mobile money). */
  prepareOnboarding: ["owner", "staff"],
  /** See every organization: donations, supporters, visitors, private details, activity. */
  viewOrgData: ["owner", "staff"],
  /** Edit organizations, hide updates, manage their sign-ins, publish or pause sites. */
  editOrgs: ["owner", "staff"],
  /** Write, publish and remove blog posts. */
  writeBlog: ["owner", "staff"],
  /** Put volunteers on an organization to research it. */
  assignVolunteers: ["owner", "staff"],
  /** Choose which staff may approve which organizations. */
  delegateApproval: ["owner"],
  /** Add or remove people on the Givehall team and change roles. */
  manageTeam: ["owner"],
} satisfies Record<string, AdminRole[]>;

export type Permission = keyof typeof rules;
type Me = { role: AdminRole; userId: string };

export function can(role: AdminRole, perm: Permission) {
  return (rules[perm] as AdminRole[]).includes(role);
}

/** Staff see every application; volunteers only the ones they're assigned to. */
export function canSeeApplication(me: Me, app: Pick<Application, "volunteers">) {
  return me.role !== "volunteer" || (app.volunteers ?? []).includes(me.userId);
}

/** The final yes or no: the owner, or a staff member the owner delegated this one to. */
export function canDecide(me: Me, app: Pick<Application, "approvers">) {
  return me.role === "owner" || (me.role === "staff" && (app.approvers ?? []).includes(me.userId));
}

export const roleLabel: Record<AdminRole, string> = { owner: "Owner", staff: "Staff", volunteer: "Volunteer" };

export const roleDescriptions: [AdminRole, string][] = [
  ["owner", "Everything. Gives the final yes or no, chooses which staff can approve which organizations, and manages the team."],
  ["staff", "Sees every organization's data and activity, edits them, prepares onboarding and assigns volunteers. Approves an application only when the owner has delegated it to them; otherwise recommends."],
  ["volunteer", "Sees only the organizations they're assigned to. Researches them, adds notes, ticks the checks and recommends approve or decline. Never sees donations or supporters."],
];
