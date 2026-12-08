import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { OrgCard } from "@/components/org-row";
import { HeroHall } from "@/components/hero-hall";
import { Container, Kicker, SampleNote } from "@/components/section";
import { VerifiedStamp } from "@/components/verified-badge";
import { buttonVariants } from "@/components/ui/button";
import { listPublicOrgs } from "@/lib/store";
import { site } from "@/lib/site";
import { VideoPlayer } from "@/components/video-section";

const promises = [
  ["Free", "No setup fees, no subscriptions and no share of donations. Not now, not later."],
  ["Verified", "Every organization is reviewed by a person before it joins, so supporters can give with confidence."],
  ["Supported", "We set up your website with you, and we are a message away whenever you need help."],
];

const icons: Record<string, React.ReactNode> = {
  stamp: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  news: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  money: <><rect x="3" y="7" width="18" height="11" rx="2" /><circle cx="12" cy="12.5" r="2.5" /></>,
  key: <><circle cx="8" cy="12" r="4" /><path d="M12 12h9M18 12v3M21 12v2" /></>,
};

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 text-primary" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}

const features = [
  {
    title: "A mark of trust",
    icon: "stamp",
    body: "The Verified stamp tells every visitor that a real person has checked who you are, spoken with your team and confirmed your work.",
  },
  {
    title: "Your story, kept current",
    icon: "news",
    body: "Share news, photos and milestones in a few minutes, so supporters see the work as it happens rather than a page that never changes.",
  },
  {
    title: "Giving made simple",
    icon: "money",
    body: "Supporters will be able to give by card or mobile money, straight to your organization's own account. We are introducing this carefully, starting with our pilot partners.",
  },
  {
    title: "Always yours",
    icon: "key",
    body: "Your name, words, photos and supporters belong to you. Bring your own web address whenever you are ready, and take your content with you if you ever leave.",
  },
];

const steps = [
  ["Apply", "Tell us about your organization in a short form. It takes about ten minutes."],
  ["Meet us", "We read every application ourselves and arrange a short call to learn about your work."],
  ["Get verified", "Once approved, you receive the Verified stamp and a free web address of your own."],
  ["Go live", "We help you publish your story and photos. From then on, sharing updates is in your hands."],
];

export default async function Home() {
  const organizations = (await listPublicOrgs()).slice(0, 3);
  return (
    <>
      {/* Hero: a hall with its door open */}
      <section className="relative overflow-hidden bg-cardinal-deep text-white">
        <Container className="relative z-10 pt-20 pb-4 text-center sm:pt-28">
          <h1 className="mx-auto max-w-4xl text-[52px] leading-[1.02] tracking-[-0.02em] sm:text-[84px] lg:text-[100px]">
            A home for every good mission.
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-[18px] leading-relaxed text-[#F6DADF] sm:text-[20px]">
            Givehall gives small charities, foundations and community groups a free, trusted website, so the people who
            want to help can find them, believe in them and support their work.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/apply" className={buttonVariants({ size: "lg", variant: "light", className: "text-primary hover:bg-[#FBF1F1]" })}>Apply to join</Link>
            <Link href="/organizations" className={buttonVariants({ size: "lg", variant: "outline", className: "border-white/70 text-white hover:bg-white hover:text-primary" })}>
              Meet the members
            </Link>
          </div>
        </Container>
        <HeroHall className="block h-[230px] w-full sm:h-[320px] lg:h-[380px]" />
      </section>

      {/* The statement */}
      <Container className="py-20 sm:py-28">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-16">
        <h2 className="text-[40px] leading-[1.06] tracking-[-0.02em] sm:text-[56px]">
          Good work deserves to be seen.
        </h2>
        <div className="space-y-4 text-[18px] leading-relaxed text-muted-foreground md:pt-2">
          <p>
            Every day, small organizations do remarkable things. They pay school fees, run reading rooms, care for elders
            and keep families fed. Too often, nobody beyond their own community knows.
          </p>
          <p>
            When a donor or partner looks them up and finds nothing, trust never has a chance to begin. We started
            Givehall so that size and budget never decide whether good work gets noticed.
          </p>
        </div>
        </div>
        <dl className="mt-16 grid gap-px overflow-hidden rounded-[var(--radius)] bg-border sm:grid-cols-3">
          {promises.map(([t, d]) => (
            <div key={t} className="bg-background p-7 sm:p-8">
              <dt className="font-display text-[38px] leading-none text-primary">{t}</dt>
              <dd className="mt-3 text-[16px] leading-relaxed text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* Video */}
      <section className="bg-secondary">
        <Container className="grid items-center gap-10 py-20 sm:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-14">
          <div>
            <Kicker>See it in action</Kicker>
            <h2 className="mt-4 text-[36px] leading-[1.08] sm:text-[46px]">How Givehall works, in two minutes.</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
              Follow one organization from its application to a live, verified website, and see what supporters find
              when they visit.
            </p>
            <Link href="/apply" className={buttonVariants({ className: "mt-7" })}>Apply to join</Link>
          </div>
          <VideoPlayer url={site.videoUrl} title="How Givehall works" />
        </Container>
      </section>

      {/* A quiet quote band */}
      <section>
        <Container className="py-20 text-center sm:py-24">
          <blockquote className="mx-auto max-w-3xl text-[28px] leading-[1.3] font-medium tracking-[-0.02em] sm:text-[36px]">
            &ldquo;When someone hears about a good cause, the first thing they do is look it up. What they find decides whether they help.&rdquo;
          </blockquote>
          <p className="eyebrow mt-6 text-primary">Why Givehall exists</p>
        </Container>
      </section>

      {/* What members get */}
      <section className="border-t border-border">
      <Container className="py-20 sm:py-28">
        <div className="max-w-3xl">
          <Kicker>What members get</Kicker>
          <h2 className="mt-4 text-[38px] leading-[1.08] tracking-[-0.02em] sm:text-[52px]">
            Everything you need to be found, trusted and supported.
          </h2>
        </div>
        <div className="mt-14 grid gap-x-14 gap-y-12 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title}>
              <Icon name={f.icon} />
              <h3 className="mt-4 text-[21px] leading-snug">{f.title}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </Container>

      </section>

      {/* The stamp: dark split section */}
      <section className="bg-night text-[#F4EFEA]">
        <Container className="grid items-center gap-12 py-20 sm:py-28 md:grid-cols-2">
          <div className="text-center md:text-left">
            <p className="eyebrow text-[#F7A8B6]">What the stamp means</p>
            <h2 className="mt-4 text-[38px] leading-[1.08] tracking-[-0.02em] sm:text-[52px]">
              Behind every website, a person who checked.
            </h2>
            <ul className="mt-8 space-y-5 text-left">
              {[
                ["We confirm who they are", "Registration or community references, the people in charge, and where they work."],
                ["We speak with them", "A real conversation with the team, not just a form."],
                ["Gifts go straight to them", "Donations go to the organization's own account. Givehall never holds the money."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="mt-2.5 size-2 flex-none rounded-full bg-[#F7A8B6]" aria-hidden="true" />
                  <span><span className="font-semibold">{t}.</span> <span className="text-[#E2CBCF]">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center">
            <div className="grid aspect-square w-full max-w-[420px] place-items-center rounded-[var(--radius)] bg-[#FFF8F6]">
              <VerifiedStamp className="size-[70%]" />
            </div>
          </div>
        </Container>
      </section>

      {/* How joining works */}
      <Container className="py-20 sm:py-28">
        <div className="max-w-3xl">
          <Kicker>How joining works</Kicker>
          <h2 className="mt-4 text-[38px] leading-[1.08] tracking-[-0.02em] sm:text-[52px]">
            Joining is by application, because trust is earned, not assumed.
          </h2>
        </div>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t-2 border-primary pt-5">
              <span className="font-display text-[48px] leading-none text-primary" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-3 text-[21px]"><span className="sr-only">Step {i + 1}: </span>{t}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12">
          <Link href="/apply" className={buttonVariants({ size: "lg" })}>Start your application</Link>
        </div>
      </Container>

      {/* Members */}
      <section className="bg-secondary">
        <Container className="py-20 sm:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Kicker>Members</Kicker>
              <h2 className="mt-4 text-[38px] leading-[1.08] tracking-[-0.02em] sm:text-[52px]">Verified so far.</h2>
              <p className="mt-3 max-w-xl text-[17px] text-muted-foreground">Our first partner is in Uganda, and more organizations are joining as we grow.</p>
            </div>
            <Link href="/organizations" className={buttonVariants({ variant: "outline" })}>See all organizations</Link>
          </div>
          {organizations.length > 0 ? (
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {organizations.map((org) => <OrgCard key={org.slug} org={org} />)}
            </div>
          ) : (
            <p className="mt-10 text-center text-[17px] text-muted-foreground">Our first members are being verified now.</p>
          )}
          {organizations.some((o) => o.sample) && (
            <SampleNote className="mt-8">Sample listings while we collect each organization&apos;s real story and photos.</SampleNote>
          )}
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
