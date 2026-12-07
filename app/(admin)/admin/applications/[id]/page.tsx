import Link from "next/link";
import { notFound } from "next/navigation";
import { Panel } from "@/components/app-shell";
import { AssignForm, DeclineForm, NoteForm, OnboardForm, RecommendForm, ReturnForm, UnassignForm } from "@/components/admin-forms";
import { requireAdmin } from "@/lib/auth";
import { can, canDecide, canSeeApplication } from "@/lib/permissions";
import { rootDomain } from "@/lib/domains";
import { getApplication, listTeam } from "@/lib/store";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";

export default async function ApplicationPage(props: PageProps<"/admin/applications/[id]">) {
  const { id } = await props.params;
  const [me, app] = await Promise.all([requireAdmin(), getApplication(id)]);
  if (!app || !canSeeApplication(me, app)) notFound();
  const reviews = can(me.role, "reviewApplications");
  const decides = canDecide(me, app);
  const team = can(me.role, "assignVolunteers") ? await listTeam() : [];
  const named = (ids: string[] = []) => ids.map((uid) => team.find((t) => t.userId === uid)).filter((t) => t !== undefined);
  const volunteers = named(app.volunteers);
  const approvers = named(app.approvers);
  const open = app.status === "pending" || app.status === "awaiting_approval";
  const rec = app.recommendation;
  const statusText = { pending: "In review", awaiting_approval: "Awaiting the owner's approval", approved: "Approved", declined: "Declined" }[app.status];

  const facts: [string, string | undefined][] = [
    ["Type", app.orgType],
    ["Where", `${app.city}, ${app.country}`],
    ["Started", app.founded],
    ["Registration", app.registration || "Not registered / not given"],
    ["Who can vouch", app.references],
    ["Online now", app.links],
    ["Wants", app.needs.join(", ")],
    ["Preferred address", app.preferredSubdomain ? `${app.preferredSubdomain}.${rootDomain}` : undefined],
    ["Owns a domain", app.ownDomain],
    ["Heard about us", app.heard],
  ];

  return (
    <div>
      <Link href="/admin/applications" className="text-[14px] font-semibold text-primary hover:underline">← All applications</Link>
      <div className="mt-5 grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="space-y-12">
          <section>
            <p className="text-[13px] font-bold text-primary uppercase">{statusText} · Applied {when(app.createdAt)}</p>
            <h2 className="mt-1 text-[36px] leading-[1.05] font-semibold tracking-[-0.02em]">{app.orgName}</h2>
            <p className="mt-4 text-[17px] leading-relaxed">{app.mission}</p>
            <dl className="mt-6 border-b border-border">
              {facts.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="grid gap-1 border-t border-border py-2.5 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
                  <dt className="text-[14px] text-muted-foreground">{k}</dt>
                  <dd className="text-[15px]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Panel title="Contact">
            <dl className="space-y-1 text-[15px]">
              <div><dt className="inline text-muted-foreground">Name: </dt><dd className="inline font-semibold">{app.contactName}{app.role ? `, ${app.role}` : ""}</dd></div>
              <div><dt className="inline text-muted-foreground">Email: </dt><dd className="inline font-semibold break-all">{app.email}</dd></div>
              <div><dt className="inline text-muted-foreground">Phone / WhatsApp: </dt><dd className="inline font-semibold">{app.phone}</dd></div>
            </dl>
          </Panel>

          <Panel title="Review notes">
            {app.notes.length > 0 && (
              <ol className="mb-5">
                {app.notes.map((n) => (
                  <li key={n.id} className="border-b border-border py-3">
                    <p className="text-[13px] text-muted-foreground">{n.author} · {when(n.at)}</p>
                    <p className="mt-0.5 text-[15px]">{n.body}</p>
                  </li>
                ))}
              </ol>
            )}
            {reviews && open && <NoteForm applicationId={app.id} />}
          </Panel>
        </div>

        <div className="space-y-12">
          {open && rec && app.status === "awaiting_approval" && (
            <Panel title="Recommendation">
              <p className="text-[13px] font-bold text-primary uppercase">{rec.decision === "approve" ? "Approve" : "Decline"}</p>
              <p className="mt-1 text-[17px] leading-relaxed">&ldquo;{rec.reason}&rdquo;</p>
              <p className="mt-2 text-[14px] text-muted-foreground">{rec.by} · {when(rec.at)}</p>
              <ul className="mt-4 space-y-1 text-[15px]">
                {([["references", "Spoke to a reference"], ["registration", "Registration checked"], ["call", "Had a call with them"]] as const).map(([k, label]) => (
                  <li key={k} className={app.checks?.[k] ? "" : "text-muted-foreground"}>
                    <span aria-hidden="true" className={app.checks?.[k] ? "text-success" : ""}>{app.checks?.[k] ? "✓" : "○"}</span>{" "}
                    {label}<span className="sr-only">{app.checks?.[k] ? ": done" : ": not done"}</span>
                  </li>
                ))}
              </ul>
              {!decides && <p className="mt-4 border-l-[3px] border-primary pl-3 text-[14px]">Waiting for the final decision. You can still update the recommendation below.</p>}
            </Panel>
          )}
          {can(me.role, "assignVolunteers") && (
            <Panel title="Who's on this">
              <h3 className="text-[15px] font-semibold">Researching</h3>
              <ul className="mt-1 mb-4">
                {volunteers.length ? volunteers.map((v) => (
                  <li key={v.userId} className="flex items-center justify-between gap-3 border-b border-border py-2 text-[15px]">
                    {v.name} {open && <UnassignForm applicationId={app.id} kind="volunteer" userId={v.userId} name={v.name} />}
                  </li>
                )) : <li className="text-[14px] text-muted-foreground">No volunteer yet. Staff can research it themselves, or assign one.</li>}
              </ul>
              {open && <AssignForm applicationId={app.id} kind="volunteer" options={team.filter((t) => t.role === "volunteer" && !app.volunteers?.includes(t.userId))} />}

              <h3 className="mt-8 text-[15px] font-semibold">Can give the final decision</h3>
              <ul className="mt-1 mb-4">
                <li className="border-b border-border py-2 text-[15px]">Owner</li>
                {approvers.map((a) => (
                  <li key={a.userId} className="flex items-center justify-between gap-3 border-b border-border py-2 text-[15px]">
                    {a.name} (staff) {open && can(me.role, "delegateApproval") && <UnassignForm applicationId={app.id} kind="approver" userId={a.userId} name={a.name} />}
                  </li>
                ))}
              </ul>
              {open && can(me.role, "delegateApproval") && (
                <AssignForm applicationId={app.id} kind="approver" options={team.filter((t) => t.role === "staff" && !app.approvers?.includes(t.userId))} />
              )}
            </Panel>
          )}
          {open && decides ? (
            <>
              <Panel title={app.status === "awaiting_approval" ? "Your decision" : "Approve after the interview"}>
                <OnboardForm app={app} rootDomain={rootDomain} />
              </Panel>
              <Panel title="Or decline">
                <DeclineForm applicationId={app.id} />
              </Panel>
              {app.status === "awaiting_approval" && (
                <Panel title="Or send it back">
                  <ReturnForm applicationId={app.id} />
                </Panel>
              )}
            </>
          ) : open && reviews ? (
            <Panel title={rec ? "Update the recommendation" : "Recommend a decision"}>
              <p className="mb-5 text-[15px] leading-relaxed text-muted-foreground">
                You research and recommend; the owner, or staff they&apos;ve delegated this one to, gives the final yes or no. Nothing is approved, created or emailed to the applicant until then.
              </p>
              <RecommendForm app={app} rootDomain={rootDomain} withOnboarding={can(me.role, "prepareOnboarding")} />
            </Panel>
          ) : open ? (
            <Panel title="Decision">
              <p className="text-[15px] text-muted-foreground">Still being reviewed.</p>
            </Panel>
          ) : (
            <Panel title="Decision">
              <p className="text-[15px]">
                {app.status === "approved" ? "Approved" : "Declined"}
                {app.decidedAt ? ` on ${when(app.decidedAt)}` : ""}.
              </p>
              {app.orgSlug && (
                <Link href={`/organizations/${app.orgSlug}`} className="mt-3 inline-block font-semibold text-primary hover:underline">
                  View their profile →
                </Link>
              )}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
