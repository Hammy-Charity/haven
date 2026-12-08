import Link from "next/link";
import type { Organization } from "@/data/organizations";
import { PrintPicture } from "@/components/print-picture";
import { VerifiedBadge } from "@/components/verified-badge";
import { Badge } from "@/components/ui/badge";
import { siteHost, siteUrl } from "@/lib/domains";

/** One member organization in a list. */
export function OrgRow({ org }: { org: Organization }) {
  return (
    <article className="group relative grid gap-5 border-t border-border py-8 sm:grid-cols-[240px_minmax(0,1fr)] sm:gap-8">
      <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius)]">
        <PrintPicture scene={org.scene} label={`Illustration for ${org.name}`} />
      </div>
      <div className="flex flex-col">
        <p className="eyebrow text-primary">
          {org.city}, {org.country}
        </p>
        <h3 className="mt-2 text-[28px] leading-[1.12] tracking-[-0.01em] sm:text-[32px]">
          <Link href={`/organizations/${org.slug}`} className="after:absolute after:inset-0 group-hover:underline decoration-primary decoration-2 underline-offset-4 focus-visible:outline-none">
            {org.name}
          </Link>
        </h3>
        <a
          href={siteUrl(org)}
          className="relative z-10 mt-1.5 self-start text-[15px] font-semibold underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
        >
          {siteHost(org)} ↗
        </a>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-muted-foreground">{org.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <VerifiedBadge />
          {org.isPilot && <Badge variant="highlight">Pilot partner</Badge>}
          <span className="text-[13px] text-muted-foreground">{org.type} · {org.focus.join(", ")}</span>
        </div>
        <span className="mt-4 text-[14px] font-semibold text-primary">Read their profile →</span>
      </div>
    </article>
  );
}

/** A member organization as a card, for grids on the homepage. */
export function OrgCard({ org }: { org: Organization }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[var(--radius)] bg-card shadow-[0_1px_2px_rgba(29,27,26,0.06),0_8px_24px_-12px_rgba(29,27,26,0.18)] transition-shadow hover:shadow-[0_2px_4px_rgba(29,27,26,0.08),0_16px_36px_-14px_rgba(29,27,26,0.28)]">
      <div className="aspect-[4/3] overflow-hidden">
        <PrintPicture scene={org.scene} label={`Illustration for ${org.name}`} className="transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-primary">{org.city}, {org.country}</p>
        <h3 className="mt-2 text-[24px] leading-snug">
          <Link href={`/organizations/${org.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{org.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">{org.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <VerifiedBadge />
          {org.isPilot && <Badge variant="highlight">Pilot partner</Badge>}
        </div>
      </div>
    </article>
  );
}
