import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { Figure } from "@/components/print-picture";
import { Container, PageIntro, SectionHead } from "@/components/section";

export const metadata: Metadata = { title: "About us" };

const beliefs = [
  {
    title: "Good work deserves to be seen",
    body: "The size of an organization's budget should not decide whether the world can find it. A volunteer-run library deserves the same credible web presence as a large international charity.",
  },
  {
    title: "Trust is earned by people, not software",
    body: "Anyone can make a website. What supporters need is confidence that the group behind it is real. That's why we review and approve every member ourselves.",
  },
  {
    title: "Organizations own what they make",
    body: "Their stories, photos, supporters and web address belong to them. We build the tools; we never hold their identity or data hostage.",
  },
  {
    title: "Built for where the work happens",
    body: "Most of our members run their organizations from a phone, often on a slow or expensive connection. We design for that first, not as an afterthought.",
  },
];

const faqs = [
  {
    q: "Is Givehall really free?",
    a: "Yes. Member organizations pay nothing to join, nothing per month and nothing on donations from us. Payment providers may charge their own small transaction fees, which we will always show clearly.",
  },
  {
    q: "How is Givehall funded?",
    a: "Through grants, partnerships, sponsorships and donated technology support. We will never fund Givehall by charging the organizations we exist to serve.",
  },
  {
    q: "Who can join?",
    a: "Small nonprofits of every kind: charities, foundations, children's homes, schools and libraries, faith-based and community groups. You don't need to be big, but you do need to be doing real work in a real community.",
  },
  {
    q: "Do we need to be officially registered?",
    a: "Registration helps, but it isn't always required. Many genuine community groups are not yet registered. In that case we ask for references from people who know your work, such as a local leader, school or partner organization.",
  },
  {
    q: "What web address will our website have?",
    a: "Yes. Every member gets a free address such as yourname.givehall.example the day it is approved. If you already own a domain, or buy one later, we help you connect it and it becomes your main address. The free one keeps working too, and the domain always stays in your name.",
  },
  {
    q: "Where does donated money go?",
    a: "Straight to your organization's own mobile money or bank account. Givehall never holds donations. Online giving is being piloted with our first member before it opens to everyone.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro kicker="About us" title="We help small nonprofits become visible, credible and connected.">
        <p>
          Givehall is a platform that gives charities, foundations and community groups a free, verified website and simple
          tools to share their impact and receive support.
        </p>
      </PageIntro>

      <Container className="pb-16 sm:pb-24">
        <SectionHead label="Our story" title="Why we started" />
        <div className="mt-8 grid gap-10 md:ml-[232px] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
          <div className="space-y-5 text-[17px] leading-[1.7]">
            <p className="dropcap">
              Many of the organizations doing the most important work are also the smallest. They run feeding
              programmes, after-school libraries, girls&apos; scholarship funds and children&apos;s homes, often on almost
              nothing. What they rarely have is money for a developer or time to maintain a website.
            </p>
            <p>
              That gap matters. A donor who hears about a group in Kampala or Kisumu will search for it online. If
              nothing credible comes up, they move on, and the people the organization serves lose out.
            </p>
            <p>
              Givehall was started to fix that. Instead of every organization paying for its own website, we build and
              maintain one shared platform that gives each of them a professional site of their own, for free. We begin
              with one pilot organization in Uganda, building and testing every feature alongside the people who will
              use it, before opening our doors more widely.
            </p>
          </div>
          <Figure
            scene="community"
            label="Print-style illustration: neighbours gathered under a large tree"
            frameClassName="aspect-[4/5]"
            caption="We build alongside our pilot partner in Uganda before opening more widely."
          />
        </div>
      </Container>

      <section className="bg-secondary py-16 sm:py-24">
        <Container>
          <SectionHead label="What we believe" title="Four things we won't compromise on." />
          <div className="mt-8 grid gap-x-10 md:ml-[232px] sm:grid-cols-2">
            {beliefs.map((b) => (
              <div key={b.title} className="border-t border-border py-6">
                <h3 className="text-[24px] leading-tight font-semibold">{b.title}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{b.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className="pt-16 sm:pt-24">
        <SectionHead label="Who we are" title="A small team and a circle of volunteers.">
          <p>
            Givehall is run by a small core team, with volunteers who photograph, translate, verify applicants and build
            the platform.
          </p>
        </SectionHead>
        <p className="mt-6 md:ml-[232px]">
          <Link href="/team" className="text-[16px] font-semibold underline decoration-primary decoration-2 underline-offset-[6px] hover:text-primary">
            Meet the team and volunteers
          </Link>
        </p>
      </Container>

      <Container className="py-16 sm:py-24">
        <SectionHead label="Questions" title="What people ask us most.">
          <p>Something else on your mind? Write to us and a person will answer.</p>
        </SectionHead>
        <div className="mt-8 border-b border-border md:ml-[232px]">
          {faqs.map((f) => (
            <details key={f.q} className="group border-t border-border">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-[22px] leading-snug font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="font-sans text-3xl leading-none font-light text-primary transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-2xl pb-6 text-[16px] leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>

      <CtaBand />
    </>
  );
}
