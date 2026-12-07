import { Panel } from "@/components/app-shell";
import { SettingsForm } from "@/components/member-forms";
import { requireMember } from "@/lib/auth";
import { siteUrl, subdomainHost } from "@/lib/domains";
import { getOrg } from "@/lib/store";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  const me = await requireMember();
  const org = (await getOrg(me.orgSlug))!;
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <SettingsForm
        defaults={{
          summary: org.summary,
          story: org.story,
          email: org.contact?.email ?? "",
          phone: org.contact?.phone ?? "",
          whatsapp: org.contact?.whatsapp ?? "",
          address: org.contact?.address ?? "",
          template: org.template,
          customDomain: org.customDomain?.host ?? "",
        }}
      />
      <aside className="space-y-10 lg:sticky lg:top-8 lg:self-start">
        <Panel title="Your web addresses">
          <dl className="space-y-3 text-[15px]">
            <div>
              <dt className="text-muted-foreground">Free address (always works)</dt>
              <dd className="font-semibold break-all">{subdomainHost(org)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Your own domain</dt>
              <dd className="font-semibold break-all">
                {org.customDomain ? (
                  <>
                    {org.customDomain.host}{" "}
                    {org.customDomain.status === "pending" ? (
                      <span className="bg-highlight px-1.5 font-normal text-highlight-foreground">waiting for the DNS record</span>
                    ) : (
                      <span className="font-normal text-success">connected</span>
                    )}
                  </>
                ) : (
                  <span className="font-normal text-muted-foreground">None yet</span>
                )}
              </dd>
            </div>
          </dl>
          <a href={siteUrl(org)} className="mt-5 inline-block font-semibold underline decoration-primary decoration-2 underline-offset-4">View your website ↗</a>
        </Panel>
        <Panel title="What only Haven can change">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Your organization&apos;s name, your free address and your Verified status. Write to us if any of these need
            to change.
          </p>
        </Panel>
      </aside>
    </div>
  );
}
