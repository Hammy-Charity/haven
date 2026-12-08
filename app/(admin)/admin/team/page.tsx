import { ActivityList } from "@/components/activity-list";
import { Panel } from "@/components/app-shell";
import { InviteTeammateForm, TeammateRoleForm } from "@/components/admin-forms";
import { requirePermission } from "@/lib/auth";
import { roleDescriptions, roleLabel } from "@/lib/permissions";
import { getAudit, listApplications, listTeam } from "@/lib/store";

export const metadata = { title: "Team & activity" };


export default async function TeamPage() {
  const me = await requirePermission("viewOrgData");
  const [team, audit, apps] = await Promise.all([listTeam(), getAudit({ limit: 60 }), listApplications()]);
  const open = apps.filter((a) => a.status === "pending" || a.status === "awaiting_approval");
  const onIt = (userId: string, kind: "volunteers" | "approvers") => open.filter((a) => a[kind]?.includes(userId));
  const isOwner = me.role === "owner";

  return (
    <div className="space-y-12">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title={`The Givehall team (${team.length})`}>
          <ul>
            {team.map((t) => (
              <li key={t.userId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border py-3">
                <span>
                  <span className="font-semibold">{t.name}</span>
                  <span className="block text-[13px] text-muted-foreground break-all">
                    {t.email} · {roleLabel[t.role]}{t.invited ? " · invited, not signed in yet" : ""}
                  </span>
                  {(t.role === "volunteer" || t.role === "staff") && (() => {
                    const list = onIt(t.userId, t.role === "volunteer" ? "volunteers" : "approvers");
                    if (!list.length) return null;
                    return (
                      <span className="mt-0.5 block text-[13px]">
                        {t.role === "volunteer" ? "Researching: " : "Can approve: "}
                        {list.map((a, i) => <span key={a.id}>{i > 0 && ", "}<a href={`/admin/applications/${a.id}`} className="font-semibold underline decoration-primary underline-offset-2">{a.orgName}</a></span>)}
                      </span>
                    );
                  })()}
                </span>
                {isOwner && t.userId !== me.userId && <TeammateRoleForm userId={t.userId} name={t.name} role={t.role} />}
                {t.userId === me.userId && <span className="text-[13px] text-muted-foreground">That&apos;s you</span>}
              </li>
            ))}
          </ul>
          {isOwner ? (
            <div className="mt-8">
              <h3 className="text-[20px] font-semibold">Add someone to the team</h3>
              <p className="mt-1 mb-4 text-[14px] text-muted-foreground">They get an email with a sign-in link. Staff can see supporters&apos; personal details, so add only people you trust as staff. Volunteers see only the organizations you or staff assign them.</p>
              <InviteTeammateForm />
            </div>
          ) : (
            <p className="mt-5 text-[14px] text-muted-foreground">Only owners can add people or change roles.</p>
          )}
        </Panel>

        <Panel title="What each role can do">
          <dl>
            {roleDescriptions.map(([r, d]) => (
              <div key={r} className="border-b border-border py-3">
                <dt className="font-semibold">{roleLabel[r]}</dt>
                <dd className="mt-0.5 text-[15px] leading-relaxed text-muted-foreground">{d}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      <Panel title="Activity log">
        <p className="mb-4 text-[14px] text-muted-foreground">Every approval, edit, hidden update, sign-in change and supporter-list download, with who did it. Entries can&apos;t be edited or deleted.</p>
        <ActivityList entries={audit} />
      </Panel>
    </div>
  );
}
