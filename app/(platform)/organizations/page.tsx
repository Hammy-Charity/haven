import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { OrgDirectory } from "@/components/org-directory";
import { Container, PageIntro, SampleNote } from "@/components/section";
import { listPublicOrgs } from "@/lib/store";

export const metadata: Metadata = { title: "Organizations" };

export default async function OrganizationsPage() {
  const organizations = await listPublicOrgs();
  const countries = Array.from(new Set(organizations.map((o) => o.country))).sort();
  return (
    <>
      <PageIntro kicker="Organizations" title="The organizations we have verified.">
        <p>
          Every organization here applied, was reviewed by a person and approved. Our first member and pilot partner is
          in Uganda, with more joining as we grow.
        </p>
      </PageIntro>
      <Container className="pb-16 sm:pb-24">
        {organizations.length > 0 ? (
          <OrgDirectory organizations={organizations} countries={countries} />
        ) : (
          <p className="border-y border-border py-10 text-[17px] text-muted-foreground">
            Our first member organizations are being verified now. Their pages will appear here as soon as they go live.
          </p>
        )}
        {organizations.some((o) => o.sample) && (
          <SampleNote className="mt-6">
            Sample listings: names, places and updates are placeholders until each organization shares its real details.
          </SampleNote>
        )}
      </Container>
      <CtaBand />
    </>
  );
}
