import Link from "next/link";
import type { Organization } from "@/data/organizations";
import { PrintPicture } from "@/components/print-picture";
import { VerifiedBadge } from "@/components/verified-badge";
import { Badge } from "@/components/ui/badge";
import { siteHost, siteUrl } from "@/lib/domains";

/** One member organization, laid out like a story in a newspaper's listings. */
export function OrgRow({ org }: { org: Organization }) {
  return (
    <article className="group relative grid gap-5 border-t border-ink py-7 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-8">
      <div className="aspect-[4/3] overflow-hidden border border-ink">
        <PrintPicture scene={org.scene} label={`Illustration for ${org.name}`} />
      </div>
      <div className="flex flex-col">
        <p className="text-[13px] font-bold tracking-wide text-primary uppercase">
          {org.city}, {org.country}
        </p>
        <h3 className="mt-1.5 text-[28px] leading-[1.08] font-semibold tracking-[-0.015em] sm:text-[32px]">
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
