import { Panel } from "@/components/app-shell";
import { CancelPayoutForm, PayoutRequestForm, SettingsForm } from "@/components/member-forms";
import { requireMember } from "@/lib/auth";
import { siteUrl, subdomainHost, subdomainsWork, siteHost } from "@/lib/domains";
import { getOrg, getOrgSecurity } from "@/lib/store";
import { PAYOUT_HOLD_HOURS } from "@/lib/types";

const at = (iso: string) =>
  new Date(new Date(iso).getTime() + PAYOUT_HOLD_HOURS * 3600e3).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  const me = await requireMember();
  const [org, security] = await Promise.all([getOrg(me.orgSlug).then((o) => o!), getOrgSecurity(me.orgSlug)]);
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
              <dd className="font-semibold break-all">{subdomainsWork ? subdomainHost(org) : siteHost(org)}</dd>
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
        <Panel title="Where donations are paid">
          <p className="text-[15px] font-semibold break-words">{security.payoutDetails ?? "Not recorded yet"}</p>
          {security.payoutPending ? (
            <div className="mt-4 space-y-3 border-l-4 border-primary bg-highlight px-4 py-3 text-[15px] text-highlight-foreground">
              <p>
                <strong>Change requested:</strong> {security.payoutPending}. It takes effect on {at(security.payoutPendingAt!)} unless someone cancels it.
              </p>
              {!security.frozenAt && <CancelPayoutForm />}
            </div>
          ) : (
            !security.frozenAt && (
              <div className="mt-4 space-y-3">
                <p className="text-[14px] text-muted-foreground">
                  To protect your donations, a new account only takes effect after {PAYOUT_HOLD_HOURS} hours, and everyone at your organization and Givehall is emailed first.
                </p>
                <PayoutRequestForm />
              </div>
            )
          )}
        </Panel>
        <Panel title="What only Givehall can change">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Your organization&apos;s name, your free address and your Verified status. Write to us if any of these need
            to change.
          </p>
        </Panel>
      </aside>
    </div>
  );
}
