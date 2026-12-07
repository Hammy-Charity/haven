import { Panel } from "@/components/app-shell";
import { UpdateForm } from "@/components/member-forms";
import { requireMember } from "@/lib/auth";
import { getOrg } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Updates" };

export default async function UpdatesPage() {
  const me = await requireMember();
  const org = (await getOrg(me.orgSlug))!;
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <Panel title="Post an update">
        <p className="mb-5 text-[15px] text-muted-foreground">It appears straight away under &ldquo;News from the field&rdquo; on your website.</p>
        <UpdateForm />
      </Panel>
      <Panel title="Published">
        <ol>
          {org.updates.map((u) => (
            <li key={u.date + u.title} className="border-b border-border py-4">
              <p className="text-[13px] font-bold text-primary">{formatDate(u.date)}</p>
              <h3 className="mt-1 text-[20px] leading-snug font-semibold">{u.title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{u.body}</p>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
