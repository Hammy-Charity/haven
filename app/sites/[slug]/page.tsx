import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Figure } from "@/components/print-picture";
import { Container, Kicker, SampleNote } from "@/components/section";
import { VerifiedStamp } from "@/components/verified-badge";
import { getSiteOrg, getSitePreview } from "@/lib/store";
import { getSession } from "@/lib/auth";
import { platformUrl, siteHost } from "@/lib/domains";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/utils";

/**
 * A member organization's own website, served at its web address
 * (e.g. tumaini.givehall.example) by proxy.ts. Same newspaper style as Givehall,
 * but the organization is the masthead. One page, light enough for any phone.
 */
export async function generateMetadata(props: PageProps<"/sites/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const org = await getSiteOrg(slug);
  return org
    ? { title: { absolute: `${org.name} · ${org.city}, ${org.country}` }, description: org.summary }
    : {};
}

export default async function OrgWebsite(props: PageProps<"/sites/[slug]">) {
  const { slug } = await props.params;
  let org = await getSiteOrg(slug);
  let preview = false;
  if (!org && (await getSession())) {
    org = await getSitePreview(slug);
    preview = !!org;
  }
  if (!org) notFound();

  const profile = platformUrl(`/organizations/${org.slug}`);

  return (
    <>
      {preview && (
        <p className="bg-highlight px-4 py-2 text-center text-[13px] font-semibold text-highlight-foreground">
          Preview: only you and the Givehall team can see this. It goes public when Givehall publishes it.
        </p>
      )}
      {/* Thin Givehall strip: the trust signal on every member site */}
      <div className="border-b border-border bg-secondary">
        <Container className="flex h-10 items-center justify-between gap-3 text-[13px]">
          <a href={profile} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5"><path d="m3 8.5 3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" /></svg>
            Verified member of {site.name}
          </a>
          <span className="truncate text-muted-foreground">{siteHost(org)}</span>
        </Container>
      </div>

      <header>
        <Container className="pt-8 pb-5 sm:pt-12">
          <p className="text-[13px] font-bold tracking-wide text-primary uppercase">{org.city}, {org.country}</p>
          <h1 className="mt-2 text-[48px] leading-[0.95] font-semibold tracking-[-0.035em] sm:text-[88px]">{org.name}</h1>
        </Container>
        <div className="h-px bg-border" />
        <Container className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-[14px]">
          <span className="font-semibold">{org.type}</span>
          {org.founded && <span className="text-muted-foreground">Since {org.founded}</span>}
          <span className="text-muted-foreground">{org.focus.join(" · ")}</span>
        </Container>
        <div className="h-px bg-border" />
      </header>

      <main id="main" className="flex-1">
        <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <div className="relative">
              <Figure
                scene={org.scene}
                label={`Print-style illustration for ${org.name}`}
                frameClassName="aspect-[16/10]"
                caption={`Photos from ${org.shortName} will appear here once they share them.`}
              />
              <VerifiedStamp className="absolute -top-5 -right-2 size-24 sm:size-28" date={formatDate(org.verifiedOn).toUpperCase()} />
            </div>

            <section className="mt-10">
              <Kicker>Who we are</Kicker>
              <p className="mt-4 font-display text-[26px] leading-[1.2] font-medium tracking-[-0.01em] sm:text-[32px]">{org.summary}</p>
              <p className="dropcap mt-6 text-[18px] leading-[1.7]">{org.story}</p>
            </section>

            <section className="mt-14">
              <h2 className="rule-heavy pt-4 text-[32px] font-semibold tracking-[-0.02em]">News from the field</h2>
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
            </section>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-8 lg:self-start">
            <section className="rounded-[var(--radius)] bg-primary p-7 text-primary-foreground">
              <h2 className="font-display text-[30px] leading-tight font-semibold">Support our work</h2>
              <p className="mt-2 text-[15px] leading-relaxed opacity-90">
                Online giving is being set up. Soon you will be able to give to {org.shortName} directly with:
              </p>
              <ul className="mt-4 border-t border-white/30">
                {org.mobileMoney.map((m) => (
                  <li key={m} className="border-b border-white/30 py-2.5 text-[15px] font-semibold">{m}</li>
                ))}
              </ul>
              <p className="mt-5 inline-block bg-white px-3 py-2 text-[14px] font-semibold text-[#141414]">Giving opens soon</p>
            </section>

            <section className="border-y border-border py-5">
              <h2 className="font-display text-[26px] font-semibold">Get in touch</h2>
              {org.contact ? (
                <dl className="mt-3 space-y-2 text-[15px]">
                  {org.contact.phone && <div><dt className="text-muted-foreground">Phone</dt><dd className="font-semibold">{org.contact.phone}</dd></div>}
                  {org.contact.whatsapp && <div><dt className="text-muted-foreground">WhatsApp</dt><dd className="font-semibold">{org.contact.whatsapp}</dd></div>}
                  {org.contact.email && <div><dt className="text-muted-foreground">Email</dt><dd className="font-semibold break-all">{org.contact.email}</dd></div>}
                  {org.contact.address && <div><dt className="text-muted-foreground">Visit us</dt><dd className="font-semibold">{org.contact.address}</dd></div>}
                </dl>
              ) : (
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                  Phone, WhatsApp and email details will appear here once {org.shortName} adds them.
                </p>
              )}
            </section>

            {org.sample && <SampleNote>Sample website: {org.shortName}&apos;s own words and photos replace this content.</SampleNote>}
          </aside>
        </Container>
      </main>

      <footer className="mt-auto bg-night text-[#F4EFEA]">
        <Container className="flex flex-col gap-3 py-8 text-[14px] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date(`${org.verifiedOn}T00:00:00Z`).getUTCFullYear()} {org.name}</p>
          <p className="text-[#B0ADA6]">
            Free website by{" "}
            <a href={platformUrl("/")} className="font-semibold text-[#F2F0EB] underline decoration-[#FF4D6A] decoration-2 underline-offset-4">
              {site.name}
            </a>{" "}
            for verified nonprofits
          </p>
        </Container>
      </footer>
    </>
  );
}
