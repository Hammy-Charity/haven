import Link from "next/link";
import { Panel } from "@/components/app-shell";
import { requireAdmin } from "@/lib/auth";
import { canDecide, canSeeApplication } from "@/lib/permissions";
import { listApplications } from "@/lib/store";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const statusStyle: Record<Application["status"], string> = {
  pending: "bg-highlight text-highlight-foreground",
  awaiting_approval: "bg-primary text-primary-foreground",
  approved: "border-[1.5px] border-success text-success",
  declined: "border-[1.5px] border-input text-muted-foreground",
};

const statusLabel: Record<Application["status"], string> = {
  pending: "In review",
  awaiting_approval: "Awaiting approval",
  approved: "Approved",
  declined: "Declined",
};

function Row({ a }: { a: Application }) {
  return (
    <li className="relative grid gap-1 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
      <div>
        <Link href={`/admin/applications/${a.id}`} className="font-display text-[22px] leading-snug font-semibold after:absolute after:inset-0 hover:underline">
          {a.orgName}
        </Link>
        <p className="text-[14px] text-muted-foreground">{a.orgType} · {a.city}, {a.country} · Applied {when(a.createdAt)}</p>
        <p className="mt-1 line-clamp-2 max-w-2xl text-[15px] text-muted-foreground">{a.mission}</p>
      </div>
      <div className="flex items-start gap-2 sm:flex-col sm:items-end">
        <span className={cn("px-2 py-0.5 text-[12px] font-bold uppercase", statusStyle[a.status])}>{statusLabel[a.status]}</span>
        {a.recommendation && a.status === "awaiting_approval" && (
          <span className="text-[13px] text-muted-foreground">{a.recommendation.by} recommends {a.recommendation.decision === "approve" ? "approving" : "declining"}</span>
        )}
        {a.notes.length > 0 && <span className="text-[13px] text-muted-foreground">{a.notes.length} note{a.notes.length > 1 ? "s" : ""}</span>}
      </div>
    </li>
  );
}

export default async function ApplicationsPage() {
  const me = await requireAdmin();
  const apps = (await listApplications()).filter((a) => canSeeApplication(me, a));
  const pending = apps.filter((a) => a.status === "pending");
  const awaiting = apps.filter((a) => a.status === "awaiting_approval");
  const mine = awaiting.filter((a) => canDecide(me, a));
  const others = awaiting.filter((a) => !canDecide(me, a));
  const decided = apps.filter((a) => a.status === "approved" || a.status === "declined");
  const volunteer = me.role === "volunteer";
  return (
    <div className="space-y-12">
      {volunteer && (
        <p className="max-w-2xl border-l-[3px] border-primary pl-3 text-[15px] leading-relaxed">
          These are the organizations you&apos;ve been assigned to research. Check their references and registration, have a call,
          then recommend approve or decline. The owner or a staff member makes the final decision.
        </p>
      )}
      {(me.role === "owner" || mine.length > 0) && (
        <Panel title={`Ready for your approval (${mine.length})`}>
          {mine.length ? <ul>{mine.map((a) => <Row key={a.id} a={a} />)}</ul> : (
            <p className="text-muted-foreground">Nothing waiting for you. When someone recommends a decision, it shows up here and you get an email.</p>
          )}
        </Panel>
      )}
      <Panel title={`${volunteer ? "To research" : "Waiting for review"} (${pending.length})`}>
        {pending.length ? <ul>{pending.map((a) => <Row key={a.id} a={a} />)}</ul> : <p className="text-muted-foreground">All caught up.</p>}
      </Panel>
      {others.length > 0 && (
        <Panel title={`Sent for approval (${others.length})`}>
          <ul>{others.map((a) => <Row key={a.id} a={a} />)}</ul>
        </Panel>
      )}
      {decided.length > 0 && (
        <Panel title="Decided">
          <ul>{decided.map((a) => <Row key={a.id} a={a} />)}</ul>
        </Panel>
      )}
    </div>
  );
}
