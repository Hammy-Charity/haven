import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Figure } from "@/components/print-picture";
import { Container, SampleNote } from "@/components/section";
import { VerifiedStamp } from "@/components/verified-badge";
import { Badge } from "@/components/ui/badge";
import { getOrganization, organizations } from "@/data/organizations";
import { formatDate } from "@/lib/utils";
import { siteHost, siteUrl, subdomainHost } from "@/lib/domains";

export function generateStaticParams() {
  return organizations.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata(props: PageProps<"/organizations/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const org = getOrganization(slug);
  return org ? { title: org.name, description: org.summary } : {};
}

export default async function OrganizationPage(props: PageProps<"/organizations/[slug]">) {
  const { slug } = await props.params;
  const org = getOrganization(slug);
  if (!org) notFound();

  return (
    <>
      <Container className="pt-8 pb-16 sm:pt-10 sm:pb-24">
        <Link href="/organizations" className="text-[14px] font-semibold text-primary hover:underline">
          ← All organizations
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <p className="text-[13px] font-bold tracking-wide text-primary uppercase">
              {org.city}, {org.country}
            </p>
            <h1 className="mt-2 text-[44px] leading-[1] font-semibold tracking-[-0.03em] sm:text-[68px]">{org.name}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-ink py-3 text-[14px]">
              {org.isPilot && <Badge variant="highlight">Pilot partner</Badge>}
              <span>{org.type}</span>
              {org.founded && <span className="text-muted-foreground">· Since {org.founded}</span>}
              <span className="text-muted-foreground">· {org.focus.join(", ")}</span>
            </div>

            <Figure
              scene={org.scene}
              label={`Print-style illustration for ${org.name}`}
              className="mt-8"
              frameClassName="aspect-[16/10]"
              caption={`Photos from ${org.shortName} will appear here once they share them.`}
            />

            <p className="dropcap mt-8 text-[19px] leading-[1.7]">{org.story}</p>

            <h2 className="rule-heavy mt-14 pt-4 text-[32px] font-semibold tracking-[-0.02em]">Latest updates</h2>
            <ol className="mt-2">
              {org.updates.map((u) => (
                <li key={u.date + u.title} className="grid gap-1 border-b border-border py-5 sm:grid-cols-[130px_minmax(0,1fr)] sm:gap-6">
                  <p className="text-[14px] font-bold text-primary">{formatDate(u.date)}</p>
                  <div>
                    <h3 className="text-[22px] leading-snug font-semibold">{u.title}</h3>
                    <p className="mt-1 text-[16px] leading-relaxed text-muted-foreground">{u.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            {org.sample && (
              <SampleNote className="mt-6">Sample profile: this page will carry {org.shortName}&apos;s own story, photos and updates.</SampleNote>
            )}
          </div>

          <aside className="space-y-8 lg:sticky lg:top-32 lg:self-start">
            <div className="border-t-[3px] border-ink pt-4">
              <p className="text-[14px] font-bold">Their website</p>
              <a
                href={siteUrl(org)}
                className="mt-2 block font-display text-[26px] leading-tight font-semibold break-all underline decoration-primary decoration-2 underline-offset-[6px] hover:text-primary"
              >
                {siteHost(org)} ↗
              </a>
              <dl className="mt-4 space-y-1.5 text-[14px]">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="text-muted-foreground">Free address:</dt>
                  <dd className="font-semibold break-all">{subdomainHost(org)}</dd>
                </div>
                {org.customDomain && (
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">Own domain:</dt>
                    <dd className="font-semibold break-all">
                      {org.customDomain.host}{" "}
                      {org.customDomain.status === "pending" ? (
                        <span className="bg-highlight px-1.5 font-normal text-highlight-foreground">being connected</span>
                      ) : (
                        <span className="font-normal text-success">connected</span>
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
            <div className="flex items-center gap-5 border-y-[3px] border-ink py-5">
              <VerifiedStamp className="size-24 shrink-0" />
              <p className="text-[15px] leading-relaxed">
                <strong>Verified by Haven</strong> on {formatDate(org.verifiedOn)}. A person reviewed this organization
                and spoke with its team before approving it.
              </p>
            </div>
            <div className="bg-primary p-6 text-primary-foreground">
              <h2 className="font-display text-[28px] leading-tight font-semibold">Support {org.shortName}</h2>
              <p className="mt-2 text-[15px] leading-relaxed opacity-90">
                Online giving is being piloted. Soon you will be able to give directly to {org.shortName} with:
              </p>
              <ul className="mt-4 border-t border-white/30">
                {org.mobileMoney.map((m) => (
                  <li key={m} className="border-b border-white/30 py-2.5 text-[15px] font-semibold">{m}</li>
                ))}
              </ul>
              <p className="mt-5 inline-block bg-white px-3 py-2 text-[14px] font-semibold text-[#141414]">Giving opens soon</p>
              <p className="mt-4 text-[13px] opacity-85">Donations go straight to the organization&apos;s own account.</p>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
