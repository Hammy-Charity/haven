import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PrintPicture } from "@/components/print-picture";
import { Container, PageIntro, SampleNote, SectionHead } from "@/components/section";
import { openRoles, pastVolunteers, team, volunteers } from "@/data/team";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Team & volunteers" };

export default function TeamPage() {
  return (
    <>
      <PageIntro kicker="Team & volunteers" title="The people behind Givehall.">
        <p>
          Givehall is run by a small team and a growing circle of volunteers who give their time, skills and local
          knowledge so that good organizations can be found.
        </p>
      </PageIntro>

      <Container className="pb-16 sm:pb-24">
        <SectionHead label="Core team" title="Who runs Givehall." />
        <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 md:ml-[232px] lg:ml-0">
          {team.map((p, i) => (
            <article key={p.role}>
              <div className="aspect-[5/4] overflow-hidden border border-border sm:aspect-[4/5]">
                <PrintPicture scene={i % 2 ? "portrait-alt" : "portrait"} label={`Portrait placeholder for ${p.role}`} />
              </div>
              <p className="mt-4 text-[13px] font-bold tracking-wide text-primary uppercase">{p.role}</p>
              <h3 className="mt-1 text-[28px] leading-tight font-semibold">{p.name}</h3>
              <p className="mt-1 text-[14px] text-muted-foreground">{p.location} · Since {p.since}</p>
              {p.bio && <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">{p.bio}</p>}
            </article>
          ))}
        </div>
      </Container>

      <section className="bg-secondary py-16 sm:py-24">
        <Container>
          <SectionHead label="Volunteers" title="Giving their time right now.">
            <p>Volunteers photograph, translate, verify and build. None of this would happen without them.</p>
          </SectionHead>
          <ul className="mt-8 border-b border-border md:ml-[232px]">
            {volunteers.map((v, i) => (
              <li key={i} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_120px] sm:items-baseline sm:gap-6">
                <p className="font-display text-[22px] font-semibold">{v.name}</p>
                <p className="text-[15px]">{v.role}<span className="text-muted-foreground"> · {v.location}</span></p>
                <p className="text-[14px] text-muted-foreground sm:text-right">Since {v.since}</p>
              </li>
            ))}
          </ul>

          <div className="mt-14 md:ml-[232px]">
            <h3 className="text-[26px] font-semibold">Past volunteers</h3>
            <p className="mt-1 text-[15px] text-muted-foreground">Thank you. Your work is part of everything Givehall does.</p>
            <ul className="mt-5 border-b border-border">
              {pastVolunteers.map((v, i) => (
                <li key={i} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_120px] sm:items-baseline sm:gap-6">
                  <p className="font-semibold">{v.name}</p>
                  <p className="text-[15px] text-muted-foreground">{v.role}</p>
                  <p className="text-[14px] text-muted-foreground sm:text-right">
                    {v.since === v.until ? v.since : `${v.since} to ${v.until}`}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <SampleNote className="mt-8 md:ml-[232px]">
            Placeholder names: real team members and volunteers will be listed here, with their permission.
          </SampleNote>
        </Container>
      </section>

      <Container className="py-16 sm:py-24">
        <SectionHead label="Volunteer with us" title="Have a skill or an afternoon to give?">
          <p>We are looking for people in these roles. Most can be done from a phone, a few hours a month.</p>
        </SectionHead>
        <dl className="mt-8 md:ml-[232px]">
          {openRoles.map((r) => (
            <div key={r.title} className="grid gap-2 border-t border-border py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:gap-8">
              <dt className="font-display text-[24px] leading-tight font-semibold">{r.title}</dt>
              <dd className="text-[16px] leading-relaxed text-muted-foreground">{r.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 border-t border-border pt-5 text-[17px] md:ml-[232px]">
          Write to <strong className="break-all">{site.email}</strong> with your name, where you are and how you would like to
          help. A person will reply.
        </p>
      </Container>

      <CtaBand />
    </>
  );
}
