import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { OrgDirectory } from "@/components/org-directory";
import { Container, PageIntro, SampleNote } from "@/components/section";
import { countries, organizations } from "@/data/organizations";

export const metadata: Metadata = { title: "Organizations" };

export default function OrganizationsPage() {
  return (
    <>
      <PageIntro kicker="Organizations" title="The organizations we have verified.">
        <p>
          Every organization here applied, was reviewed by a person and approved. Our first member and pilot partner is
          in Uganda, with more joining as we grow.
        </p>
      </PageIntro>
      <Container className="pb-16 sm:pb-24">
        <OrgDirectory organizations={organizations} countries={countries} />
        <SampleNote className="mt-6">
          Sample listings: names, places and updates are placeholders until each organization shares its real details.
        </SampleNote>
      </Container>
      <CtaBand />
    </>
  );
}
