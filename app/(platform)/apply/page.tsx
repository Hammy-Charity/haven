import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply-form";
import { Container, PageIntro } from "@/components/section";

export const metadata: Metadata = { title: "Apply to join" };

const notes = [
  ["About ten minutes", "You can fill this in on your phone. Fields marked * are required."],
  ["Read by a person", "We check your details and usually arrange a short call or WhatsApp chat before approving."],
  ["No cost, ever", "There is nothing to pay now or later. We will never ask you for money or passwords."],
];

export default function ApplyPage() {
  return (
    <>
      <PageIntro kicker="Apply to join" title="Tell us about your organization.">
        <p>
          Joining Givehall is free. Every application is read by a person, and approved organizations receive the Verified
          stamp and a website of their own.
        </p>
      </PageIntro>
      <Container className="grid gap-12 pb-16 sm:pb-24 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
        <ApplyForm />
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <dl className="border-b border-border">
            {notes.map(([t, d]) => (
              <div key={t} className="border-t border-border py-5">
                <dt className="font-display text-[22px] font-semibold">{t}</dt>
                <dd className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{d}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </Container>
    </>
  );
}
