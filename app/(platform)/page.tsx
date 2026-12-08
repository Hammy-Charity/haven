import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { OrgRow } from "@/components/org-row";
import { Figure } from "@/components/print-picture";
import { Container, Kicker, SampleNote, SectionHead } from "@/components/section";
import { VerifiedStamp } from "@/components/verified-badge";
import { buttonVariants } from "@/components/ui/button";
import { listPublicOrgs } from "@/lib/store";

const promises = [
  ["Free", "No setup fee, no monthly plan, no cut of donations. Ever."],
  ["Verified", "Every member is reviewed and approved by a person."],
  ["Phone-first", "Pages built to open fast on a basic phone and weak signal."],
];

const features = [
  {
    title: "A Verified stamp people can trust",
    body: "We don't let just anyone in. A person reviews and approves every organization before it joins, so supporters know the group behind the page is real.",
  },
  {
    title: "Updates straight from the field",
    body: "Post a photo and a few lines from your phone whenever something happens. Supporters see the work as it unfolds, not a page that hasn't changed in three years.",
  },
  {
    title: "Donations by mobile money",
    body: "Supporters will be able to give with MTN Mobile Money, Airtel Money, M-Pesa and cards, straight to your own account. We are piloting this carefully before switching it on.",
  },
  {
    title: "Light enough for any phone",
    body: "Pages are small and fast, so they open on a basic smartphone over a weak signal. You can run everything from your phone; no laptop needed.",
  },
  {
    title: "Yours to keep",
    body: "Your name, photos, words and supporters belong to you. Export your content and bring your own web address whenever you like.",
  },
  {
    title: "Free, for real",
    body: "Givehall is funded by grants, partners and sponsors, never by the organizations it serves.",
  },
];

const steps = [
  ["Apply", "Tell us about your organization in a short form. About ten minutes, and it works on a phone."],
  ["Talk with us", "We read every application ourselves, check your details and usually arrange a short call or WhatsApp chat."],
  ["Get stamped", "Once approved, your organization receives the Verified stamp and joins the member list."],
  ["Go live", "We help you publish your story, photos and contacts. Then you post updates whenever you like."],
];

export default async function Home() {
  const organizations = (await listPublicOrgs()).slice(0, 6);
  return (
    <>
      {/* Front page */}
      <Container className="pt-8 pb-14 sm:pt-12 sm:pb-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
          <div className="flex flex-col">
            <Kicker>Givehall · For charities, foundations and community groups</Kicker>
            <h1 className="mt-6 text-[52px] leading-[0.95] font-semibold tracking-[-0.035em] sm:text-[84px] lg:text-[96px]">
              A home for every good mission.
            </h1>
            <p className="mt-7 max-w-xl text-[19px] leading-relaxed text-muted-foreground">
              Givehall gives small charities, foundations, scholarship funds and community groups a free, verified website,
              so the people who want to help can find them, trust them and see what they do.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/apply" className={buttonVariants({ size: "lg" })}>Apply to join</Link>
              <Link href="/organizations" className={buttonVariants({ variant: "link", className: "text-base" })}>
                Meet the members
              </Link>
            </div>
          </div>

          <div className="relative">
            <Figure
              scene="home"
              label="Print-style illustration: a small house with a lit window, a tree, and an adult and child standing in front"
              frameClassName="aspect-[5/4] lg:aspect-square"
              caption="A home for every member. Organizations' own photos replace these illustrations when they join."
            />
            <VerifiedStamp animate className="absolute -top-6 -left-4 size-28 sm:size-36 lg:-left-12" />
          </div>
        </div>

        <dl className="mt-14 grid border-y-[3px] border-ink sm:grid-cols-3">
          {promises.map(([t, d], i) => (
            <div key={t} className={`py-5 sm:px-6 ${i > 0 ? "border-t border-border sm:border-t-0 sm:border-l" : "sm:pl-0"}`}>
              <dt className="font-display text-[26px] font-semibold text-primary">{t}</dt>
              <dd className="mt-1 text-[15px] leading-snug text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* Why */}
      <Container className="pb-16 sm:pb-24">
        <SectionHead label="Why Givehall" title="Small organizations do big work. The internet rarely shows it." />
        <div className="mt-8 grid gap-8 md:ml-[232px] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
          <div className="space-y-4 text-[17px] leading-[1.7]">
            <p className="dropcap">
              Across the world, thousands of small groups feed children, run libraries, keep girls in school and care
              for their neighbours. Most of them have no website, or one a volunteer built years ago that nobody can
              update.
            </p>
            <p>
              Without a credible place online, it is hard for donors, partners and volunteers to find them, and harder
              still to trust them. Givehall closes that gap, at no cost to the organizations themselves.
            </p>
          </div>
          <blockquote className="border-l-[3px] border-primary pl-5 font-display text-[28px] leading-[1.15] font-medium italic sm:text-[32px]">
            A donor hears about a group and searches for it. If nothing credible comes up, they move on.
          </blockquote>
        </div>
      </Container>

      {/* What members get */}
      <Container className="pb-16 sm:pb-24">
        <SectionHead label="What members get" title="Everything a small team needs to be seen, and nothing it has to pay for." />
        <dl className="mt-8 md:ml-[232px]">
          {features.map((f) => (
            <div key={f.title} className="grid gap-2 border-t border-border py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-8">
              <dt className="font-display text-[24px] leading-tight font-semibold">{f.title}</dt>
              <dd className="text-[16px] leading-relaxed text-muted-foreground">{f.body}</dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* Joining */}
      <section className="bg-secondary py-16 sm:py-24">
        <Container>
          <SectionHead label="How joining works" title="By application, because a stamp only means something if a person checked." />
          <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t}>
                <div className="flex items-center gap-3" aria-hidden="true">
                  <span className="size-3 bg-primary" />
                  <span className="h-px flex-1 bg-ink/30" />
                </div>
                <h3 className="mt-4 text-[28px] leading-none font-semibold">
                  <span className="sr-only">Step {i + 1}: </span>{t}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Members */}
      <Container className="py-16 sm:py-24">
        <SectionHead label="Members" title="Verified so far.">
          <p>Our first member and pilot partner is in Uganda.</p>
        </SectionHead>
        <div className="mt-8 border-b border-ink md:ml-[232px]">
          {organizations.length > 0 ? (
            organizations.map((org) => <OrgRow key={org.slug} org={org} />)
          ) : (
            <p className="py-6 text-[17px] text-muted-foreground">Our first members are being verified now.</p>
          )}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 md:ml-[232px]">
          {organizations.some((o) => o.sample) ? <SampleNote>Sample listings while we collect each organization&apos;s real story and photos.</SampleNote> : <span />}
          <Link href="/organizations" className={buttonVariants({ variant: "link" })}>All organizations</Link>
        </div>
      </Container>

      {/* The stamp */}
      <section className="border-t-[3px] border-ink">
        <Container className="grid items-center gap-10 py-16 sm:py-24 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <VerifiedStamp className="mx-auto size-56 sm:size-72" date="APPROVED BY HAND" />
          <div>
            <Kicker>What the stamp means</Kicker>
            <h2 className="mt-4 text-[36px] leading-[1.05] font-semibold tracking-[-0.02em] sm:text-[48px]">
              When you see it, a person has checked.
            </h2>
            <ul className="mt-8 border-b border-border">
              {[
                ["We checked who they are", "Registration or community references, the people in charge, and where they work."],
                ["We spoke with them", "A real conversation with the team, not just a form."],
                ["Donations go to them", "Money goes to the organization's own account. Givehall never holds it."],
              ].map(([t, d]) => (
                <li key={t} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6">
                  <p className="font-semibold">{t}</p>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
