import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { Container, Kicker, PageIntro, SectionHead } from "@/components/section";

export const metadata: Metadata = { title: "Mission & vision" };

const values = [
  { title: "Free for the organizations we serve", body: "No fees, no tiers, no catch. Our costs are carried by grants, partners and sponsors." },
  { title: "Verified by people", body: "Every member is reviewed and approved personally, so the badge stays meaningful." },
  { title: "Honest about impact", body: "Real photos and real updates from the field, never stock images or inflated numbers." },
  { title: "Owned by the organization", body: "Content can be exported and domains taken elsewhere. Members can always leave with what they built." },
  { title: "Light enough for any phone", body: "Pages that load quickly on a basic smartphone and a weak signal, because that is where most of our members work." },
  { title: "Grow slowly, grow well", body: "We start with one pilot and add organizations and features only when what we have is working reliably." },
];

const roadmap = [
  { when: "Now", title: "Pilot in Uganda", body: "Building the first website template together with our first member organization." },
  { when: "Next", title: "Open applications", body: "Welcoming more verified organizations, with a simple dashboard to edit their own site." },
  { when: "Then", title: "Impact updates and giving", body: "Photo updates from the phone and mobile money donations, once tested and approved for each country." },
  { when: "Later", title: "A connected network", body: "Volunteer sign-ups, partner introductions and reporting tools that help members grow." },
];

export default function MissionPage() {
  return (
    <>
      <PageIntro kicker="Mission & vision" title="Why Givehall exists, and where we are going." />

      <section className="border-y-[3px] border-ink">
        <Container className="grid md:grid-cols-2">
          <div className="py-12 md:border-r md:border-ink md:pr-10 sm:py-16">
            <Kicker>Our mission</Kicker>
            <p className="mt-6 font-display text-[30px] leading-[1.15] font-medium tracking-[-0.015em] sm:text-[38px]">
              To give small nonprofits a free, trusted home online, so they can show their work, reach the people who
              want to help, and receive support with ease.
            </p>
          </div>
          <div className="border-t border-ink py-12 sm:py-16 md:border-t-0 md:pl-10">
            <Kicker>Our vision</Kicker>
            <p className="mt-6 font-display text-[30px] leading-[1.15] font-medium tracking-[-0.015em] sm:text-[38px]">
              A world where no good organization goes <em className="text-primary">unseen or unsupported</em> because it
              lacks money or technical skills.
            </p>
          </div>
        </Container>
      </section>

      <Container className="py-16 sm:py-24">
        <SectionHead label="In practice" title="Not just a website builder." />
        <div className="mt-8 max-w-3xl space-y-5 text-[17px] leading-[1.7] md:ml-[232px]">
          <p className="dropcap">
            Our purpose is to lower the digital and financial barriers that keep small organizations from presenting
            their work professionally, reaching supporters and showing their impact.
          </p>
          <p>
            In the long run we are building shared digital infrastructure for the nonprofit world: one platform that many
            organizations can rely on, without giving up ownership of their identity or their data.
          </p>
        </div>
      </Container>

      <section className="bg-secondary py-16 sm:py-24">
        <Container>
          <SectionHead label="Our values" title="How we make decisions." />
          <dl className="mt-8 md:ml-[232px]">
            {values.map((v) => (
              <div key={v.title} className="grid gap-2 border-t border-ink py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:gap-8">
                <dt className="font-display text-[24px] leading-tight font-semibold">{v.title}</dt>
                <dd className="text-[16px] leading-relaxed text-muted-foreground">{v.body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Container className="py-16 sm:py-24">
        <SectionHead label="The road ahead" title="One pilot first. Then more, carefully." />
        <ol className="mt-10 md:ml-[232px]">
          {roadmap.map((r, i) => (
            <li key={r.title} className="relative grid gap-2 border-l-[3px] border-ink/15 pb-10 pl-7 last:pb-0 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-6">
              <span aria-hidden="true" className={`absolute top-1.5 -left-[9px] size-[15px] ${i === 0 ? "bg-primary" : "border-[3px] border-ink bg-background"}`} />
              <p className={`text-[14px] font-bold ${i === 0 ? "text-primary" : ""}`}>{r.when}</p>
              <div>
                <h3 className="text-[26px] leading-tight font-semibold">{r.title}</h3>
                <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-muted-foreground">{r.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>

      <CtaBand />
    </>
  );
}
