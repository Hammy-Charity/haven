import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintPicture } from "@/components/print-picture";
import { Container, SampleNote } from "@/components/section";
import { VerifiedStamp } from "@/components/verified-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getPublicOrg } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import { siteUrl, subdomainHost, subdomainsWork } from "@/lib/domains";

export async function generateMetadata(props: PageProps<"/organizations/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const org = await getPublicOrg(slug);
  return org ? { title: org.name, description: org.summary } : {};
}

/** A member's public profile on Givehall: who they are, proof they were checked, and where to find them. */
export default async function OrganizationPage(props: PageProps<"/organizations/[slug]">) {
  const { slug } = await props.params;
  const org = await getPublicOrg(slug);
  if (!org) notFound();

  // A short name only reads well when it was chosen on purpose, not just the first word.
  const callName = org.shortName && org.shortName !== org.name.split(" ")[0] ? org.shortName : org.name;
  const facts = [org.type, org.founded ? `Since ${org.founded}` : null, org.focus.length ? org.focus.join(", ") : null].filter(Boolean);
  const website = siteUrl(org);

  return (
    <>
      {/* Header band */}
      <section className="border-b border-border bg-secondary">
        <Container className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <Link href="/organizations" className="text-[14px] font-semibold text-primary hover:underline">← All organizations</Link>
          <div className="mt-8 grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="rounded-full border-primary/40 bg-background px-3 py-1 text-[13px] font-semibold text-primary">
                  ✓ Verified member
                </Badge>
                {org.isPilot && <Badge variant="highlight" className="rounded-full px-3 py-1 text-[13px]">Pilot partner</Badge>}
                <span className="text-[14px] text-muted-foreground">{org.city}, {org.country}</span>
              </div>
              <h1 className="mt-4 max-w-4xl text-[40px] leading-[1.04] sm:text-[60px]">{org.name}</h1>
              {facts.length > 0 && <p className="mt-4 text-[16px] text-muted-foreground">{facts.join("  ·  ")}</p>}
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={website} className={buttonVariants({ size: "lg" })}>Visit their website ↗</a>
                <a href="#support" className={buttonVariants({ size: "lg", variant: "outline" })}>Ways to support</a>
              </div>
            </div>
            <VerifiedStamp className="hidden size-36 md:block lg:size-44" date={formatDate(org.verifiedOn).toUpperCase()} />
          </div>
        </Container>
      </section>

      <Container className="grid gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
        <div className="min-w-0">
          <figure>
            <div className="aspect-[16/9] overflow-hidden rounded-[var(--radius)] bg-secondary">
              <PrintPicture scene={org.scene} label={`Illustration for ${org.name}`} />
            </div>
            <figcaption className="mt-2 text-[13px] text-muted-foreground">Photos from {callName} will appear here once they share them.</figcaption>
          </figure>

          <section className="mt-12">
            <h2 className="text-[28px] leading-tight sm:text-[32px]">About {callName}</h2>
            {org.summary && org.summary !== org.story && <p className="mt-4 text-[20px] leading-relaxed font-medium">{org.summary}</p>}
            <p className="mt-4 text-[17px] leading-[1.75] whitespace-pre-line text-foreground/85">{org.story}</p>
          </section>

          <section className="mt-14">
            <h2 className="text-[28px] leading-tight sm:text-[32px]">News from the field</h2>
            {org.updates.length ? (
              <ol className="mt-6 space-y-4">
                {org.updates.map((u) => (
                  <li key={u.date + u.title} className="rounded-[var(--radius)] border border-border p-6">
                    <p className="text-[13px] font-semibold text-primary">{formatDate(u.date)}</p>
                    <h3 className="mt-1.5 text-[20px] leading-snug">{u.title}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{u.body}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 rounded-[var(--radius)] border border-dashed border-border p-6 text-[16px] text-muted-foreground">
                {callName} hasn&apos;t posted any updates yet. When they share news, photos or milestones, they&apos;ll appear here.
              </p>
            )}
          </section>

          {org.sample && (
            <SampleNote className="mt-8">Sample profile: this page will carry {callName}&apos;s own story, photos and updates.</SampleNote>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <section id="support" className="scroll-mt-28 rounded-[var(--radius)] bg-primary p-7 text-primary-foreground">
            <h2 className="text-[24px] leading-tight">Support this work</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/90">
              Online giving is coming soon. Gifts will go straight to {callName}&apos;s own account{org.mobileMoney.length ? ", by:" : "."}
            </p>
            {org.mobileMoney.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {org.mobileMoney.map((m) => (
                  <li key={m} className="rounded-full bg-white/15 px-3 py-1 text-[14px] font-medium">{m}</li>
                ))}
              </ul>
            )}
            <p className="mt-6 inline-flex rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-primary">Giving opens soon</p>
          </section>

          <section className="rounded-[var(--radius)] border border-border p-7">
            <h2 className="text-[18px] tracking-[-0.01em]">Their website</h2>
            <a href={website} className="mt-2 inline-flex items-center gap-1 text-[16px] font-semibold text-primary hover:underline">
              Open {callName}&apos;s site ↗
            </a>
            <dl className="mt-4 space-y-2 text-[14px]">
              <div>
                <dt className="text-muted-foreground">Address</dt>
                <dd className="font-medium break-all">{website.replace(/^https?:\/\//, "")}</dd>
              </div>
              {subdomainsWork && (
                <div>
                  <dt className="text-muted-foreground">Free address</dt>
                  <dd className="font-medium break-all">{subdomainHost(org)}</dd>
                </div>
              )}
              {org.customDomain && (
                <div>
                  <dt className="text-muted-foreground">Own domain</dt>
                  <dd className="font-medium break-all">
                    {org.customDomain.host} <span className="text-muted-foreground">({org.customDomain.status === "pending" ? "being connected" : "connected"})</span>
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <section className="flex items-center gap-4 rounded-[var(--radius)] border border-border p-6">
            <VerifiedStamp className="size-20 shrink-0 md:hidden" />
            <p className="text-[14px] leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Verified by Givehall on {formatDate(org.verifiedOn)}.</strong> A person reviewed this
              organization and spoke with its team before approving it.{" "}
              <Link href="/about" className="font-semibold text-primary hover:underline">How we verify</Link>
            </p>
          </section>
        </aside>
      </Container>
    </>
  );
}
