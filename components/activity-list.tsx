import Link from "next/link";
import type { AuditEntry } from "@/lib/types";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";

/** The admin activity log: who did what, newest first. It can't be edited from the app. */
export function ActivityList({ entries }: { entries: AuditEntry[] }) {
  if (!entries.length) return <p className="text-[15px] text-muted-foreground">Nothing recorded yet.</p>;
  return (
    <ol>
      {entries.map((a) => (
        <li key={a.id} className="grid gap-0.5 border-b border-border py-2.5 text-[15px] sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-4">
          <span className="text-[13px] text-muted-foreground tabular-nums sm:pt-0.5">{when(a.at)}</span>
          <span>
            <strong>{a.actor}</strong> {a.action}{" "}
            {a.orgSlug ? (
              <Link href={`/admin/organizations/${a.orgSlug}`} className="font-semibold underline decoration-primary underline-offset-2">{a.target}</Link>
            ) : (
              <span className="font-semibold">{a.target}</span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}
