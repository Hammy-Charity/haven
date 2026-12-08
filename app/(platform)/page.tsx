import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { OrgCard } from "@/components/org-row";
import { HeroHall } from "@/components/hero-hall";
import { Container, Kicker, SampleNote } from "@/components/section";
import { VerifiedStamp } from "@/components/verified-badge";
import { buttonVariants } from "@/components/ui/button";
import { listPublicOrgs } from "@/lib/store";

const promises = [
  ["Free", "No setup fee, no monthly plan, no cut of donations. Ever."],
  ["Verified", "Every member is reviewed and approved by a person."],
  ["Phone-first", "Pages built to open fast on a basic phone and weak signal."],
];

const icons: Record<string, React.ReactNode> = {
  stamp: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  news: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 17.5h2" /></>,
  money: <><rect x="3" y="7" width="18" height="11" rx="2" /><circle cx="12" cy="12.5" r="2.5" /></>,
  key: <><circle cx="8" cy="12" r="4" /><path d="M12 12h9M18 12v3M21 12v2" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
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
    title: "A Verified stamp people can trust",
    icon: "stamp",
    body: "We don't let just anyone in. A person reviews and approves every organization before it joins, so supporters know the group behind the page is real.",
  },
  {
    title: "Updates straight from the field",
    icon: "news",
    body: "Post a photo and a few lines from your phone whenever something happens. Supporters see the work as it unfolds, not a page that hasn't changed in three years.",
  },
  {
    title: "Donations by mobile money",
    icon: "money",
    body: "Supporters will be able to give with MTN Mobile Money, Airtel Money, M-Pesa and cards, straight to your own account. We are piloting this carefully before switching it on.",
  },
  {
    title: "Light enough for any phone",
    icon: "phone",
    body: "Pages are small and fast, so they open on a basic smartphone over a weak signal. You can run everything from your phone; no laptop needed.",
  },
  {
    title: "Yours to keep",
    icon: "key",
    body: "Your name, photos, words and supporters belong to you. Export your content and bring your own web address whenever you like.",
  },
  {
    title: "Free, for real",
    icon: "heart",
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
  const organizations = (await listPublicOrgs()).slice(0, 3);
  return (
    <>
      {/* Hero: a hall with its door open */}
      <section className="relative overflow-hidden bg-night text-[#F4EFEA]">
        <Container className="relative z-10 pt-20 pb-6 text-center sm:pt-28">
          <p className="eyebrow text-[#FF8FA3]">Free · Verified · Built for any phone</p>
          <h1 className="mx-auto mt-6 max-w-4xl text-[50px] leading-[1.02] font-normal tracking-[-0.025em] sm:text-[80px] lg:text-[96px]">
            A home for every <em className="text-[#F2C14E]">good</em> mission.
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-[18px] leading-relaxed text-[#D9D0C8] sm:text-[19px]">
            Givehall gives small charities, foundations, scholarship funds and community groups a free, verified website,
            so the people who want to help can find them, trust them and see what they do.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/apply" className={buttonVariants({ size: "lg" })}>Apply to join</Link>
            <Link href="/organizations" className={buttonVariants({ size: "lg", variant: "outline", className: "border-white/60 text-white hover:bg-white hover:text-ink" })}>
              Meet the members
            </Link>
          </div>
        </Container>
        <HeroHall className="block h-[230px] w-full sm:h-[320px] lg:h-[380px]" />
      </section>

      {/* The statement */}
      <Container className="py-20 text-center sm:py-28">
        <h2 className="mx-auto max-w-3xl text-[38px] leading-[1.1] font-normal tracking-[-0.02em] sm:text-[54px]">
          Good work deserves to be found.
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-[18px] leading-relaxed text-muted-foreground">
          Across the world, small groups feed children, run libraries, fund scholarships and care for their neighbours.
          Most have no website, or one nobody can update. Without a credible place online, it is hard for donors and
          partners to find them, and harder still to trust them. Givehall closes that gap, at no cost to them.
        </p>
        <dl className="mx-auto mt-16 grid max-w-4xl gap-10 sm:grid-cols-3">
          {promises.map(([t, d]) => (
            <div key={t}>
              <dt className="font-display text-[34px] text-primary">{t}</dt>
              <dd className="mx-auto mt-2 max-w-[16rem] text-[15px] leading-relaxed text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* A quiet quote band */}
      <section className="bg-secondary">
        <Container className="py-16 text-center sm:py-20">
          <blockquote className="mx-auto max-w-3xl font-display text-[28px] leading-[1.25] italic sm:text-[36px]">
            &ldquo;A donor hears about a group and searches for it. If nothing credible comes up, they move on.&rdquo;
          </blockquote>
          <p className="eyebrow mt-6 text-muted-foreground">Why Givehall exists</p>
        </Container>
      </section>

      {/* What members get */}
      <Container className="py-20 sm:py-28">
        <div className="text-center">
          <Kicker className="justify-center">What members get</Kicker>
          <h2 className="mx-auto mt-4 max-w-3xl text-[36px] leading-[1.1] font-normal tracking-[-0.02em] sm:text-[48px]">
            Everything a small team needs to be seen, and nothing it has to pay for.
          </h2>
        </div>
        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title}>
              <Icon name={f.icon} />
              <h3 className="mt-4 text-[23px] leading-snug">{f.title}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </Container>

      {/* The stamp: dark split section */}
      <section className="bg-night text-[#F4EFEA]">
        <Container className="grid items-center gap-12 py-20 sm:py-28 md:grid-cols-2">
          <div className="text-center md:text-left">
            <p className="eyebrow text-[#FF8FA3]">What the stamp means</p>
            <h2 className="mt-4 text-[36px] leading-[1.1] font-normal tracking-[-0.02em] sm:text-[48px]">
              Every website comes with proof that a person checked.
            </h2>
            <ul className="mt-8 space-y-5 text-left">
              {[
                ["We checked who they are", "Registration or community references, the people in charge, and where they work."],
                ["We spoke with them", "A real conversation with the team, not just a form."],
                ["Donations go to them", "Money goes to the organization's own account. Givehall never holds it."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="mt-2 size-2 flex-none rounded-full bg-[#F2C14E]" aria-hidden="true" />
                  <span><span className="font-semibold">{t}.</span> <span className="text-[#CFC7C0]">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-center">
            <div className="grid aspect-square w-full max-w-[420px] place-items-center rounded-[var(--radius)] bg-[#FBF7F2]">
              <VerifiedStamp className="size-[70%]" />
            </div>
          </div>
        </Container>
      </section>

      {/* How joining works */}
      <Container className="py-20 sm:py-28">
        <div className="text-center">
          <Kicker className="justify-center">How joining works</Kicker>
          <h2 className="mx-auto mt-4 max-w-3xl text-[36px] leading-[1.1] font-normal tracking-[-0.02em] sm:text-[48px]">
            By application, because a stamp only means something if a person checked.
          </h2>
        </div>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full border border-primary/40 font-display text-[20px] text-primary" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-5 text-[24px]"><span className="sr-only">Step {i + 1}: </span>{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <Link href="/apply" className={buttonVariants({ size: "lg" })}>Start your application</Link>
        </div>
      </Container>

      {/* Members */}
      <section className="bg-secondary">
        <Container className="py-20 sm:py-28">
          <div className="text-center">
            <Kicker className="justify-center">Members</Kicker>
            <h2 className="mx-auto mt-4 max-w-3xl text-[36px] leading-[1.1] font-normal tracking-[-0.02em] sm:text-[48px]">Verified so far.</h2>
            <p className="mx-auto mt-4 max-w-xl text-[17px] text-muted-foreground">Our first member and pilot partner is in Uganda, with more joining as we grow.</p>
          </div>
          {organizations.length > 0 ? (
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {organizations.map((org) => <OrgCard key={org.slug} org={org} />)}
            </div>
          ) : (
            <p className="mt-10 text-center text-[17px] text-muted-foreground">Our first members are being verified now.</p>
          )}
          <div className="mt-10 flex flex-col items-center gap-4">
            {organizations.some((o) => o.sample) && <SampleNote>Sample listings while we collect each organization&apos;s real story and photos.</SampleNote>}
            <Link href="/organizations" className={buttonVariants({ variant: "outline" })}>See all organizations</Link>
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
