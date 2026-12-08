import { Panel } from "@/components/app-shell";
import { InvitePersonForm, PersonActions } from "@/components/member-forms";
import { requireMember } from "@/lib/auth";
import { getOrgPeople, getOrgSecurity } from "@/lib/store";
import { MAX_ORG_PEOPLE } from "@/lib/types";

export const metadata = { title: "People" };

export default async function PeoplePage() {
  const me = await requireMember();
  const [people, security] = await Promise.all([getOrgPeople(me.orgSlug), getOrgSecurity(me.orgSlug)]);
  const mine = people.find((p) => p.userId === me.userId || p.email === me.email);
  const isMain = mine?.role === "main";
  const canAdd = isMain && !security.frozenAt && people.length < MAX_ORG_PEOPLE;

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-12">
        <Panel title={`Who can sign in (${people.length} of ${MAX_ORG_PEOPLE})`}>
          <ul>
            {people.map((p) => (
              <li key={p.userId} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border py-3">
                <span>
                  <span className="font-semibold break-all">{p.email}</span>
                  <span className="block text-[13px] text-muted-foreground">
                    {p.title ?? "No title"}{p.role === "main" ? " · Main contact" : ""}{p === mine ? " · You" : ""}
                  </span>
                </span>
                {!security.frozenAt && <PersonActions userId={p.userId} email={p.email} self={p === mine} canManage={isMain} />}
              </li>
            ))}
          </ul>
          {people.length < 2 && (
            <p className="mt-4 bg-highlight px-3 py-2 text-[14px] text-highlight-foreground">
              Only one person can sign in. Add at least one more, so you never get locked out if that email is lost or hacked.
            </p>
          )}
        </Panel>

        {canAdd ? (
          <Panel title="Add someone">
            <p className="mb-5 text-[15px] text-muted-foreground">They get a sign-in link by email. Everyone at your organization is told when someone is added or removed.</p>
            <InvitePersonForm />
          </Panel>
        ) : (
          !isMain && <p className="text-[15px] text-muted-foreground">Only your main contact can add or remove people.</p>
        )}
      </div>

      <aside className="space-y-10 lg:sticky lg:top-8 lg:self-start">
        <Panel title="Lost access to an email?">
          <div className="space-y-3 text-[15px] leading-relaxed text-muted-foreground">
            <p>If someone&apos;s email is lost or hacked, your main contact can remove it here straight away and add a new one.</p>
            <p>If you can&apos;t do that, contact Givehall. We&apos;ll freeze your account so nothing can be changed, check who you are, then move your sign-in to a new email.</p>
          </div>
        </Panel>
      </aside>
    </div>
  );
}
