"use client";

import { useActionState, useState } from "react";
import { addNote, approveAndOnboard, recommendApplication, returnApplication, setAssignment, changeTeammate, declineApplication, editOrgDetails, inviteOrgAccount, inviteTeammate, removeOrgAccount, replaceOrgEmail, setOrgFrozen, decidePayoutChange, setOrgStatus, setUpdateHidden, type ActionState } from "@/app/actions/admin";
import { FormMessage } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { templates } from "@/data/templates";
import { orgTitles, type Application } from "@/lib/types";

export function NoteForm({ applicationId }: { applicationId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addNote, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="applicationId" value={applicationId} />
      <Label htmlFor="note" className="sr-only">Add a note</Label>
      <Textarea id="note" name="body" placeholder="e.g. Called the head teacher, confirms they run the library." className="min-h-24" />
      <FormMessage state={state} />
      <Button type="submit" variant="outline" disabled={pending}>Add note</Button>
    </form>
  );
}

export function DeclineForm({ applicationId }: { applicationId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(declineApplication, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="applicationId" value={applicationId} />
      <Label htmlFor="reason" className="block">Message to include <span className="font-normal text-muted-foreground">(optional)</span></Label>
      <Textarea id="reason" name="reason" className="min-h-20" placeholder="e.g. We could not confirm your references. You're welcome to apply again with a contact we can reach." />
      <label className="flex items-center gap-2 text-[15px]">
        <input type="checkbox" name="notify" defaultChecked className="size-4 accent-[var(--primary)]" /> Send them a polite email
      </label>
      <FormMessage state={state} />
      <Button type="submit" variant="outline" disabled={pending}>Decline application</Button>
    </form>
  );
}

const providerOptions = ["MTN Mobile Money", "Airtel Money", "M-Pesa", "Telecel Cash", "Orange Money", "Card"];

/** The onboarding details: filled in on the call, by staff (as a draft) or by the owner. */
function OnboardFields({ app, rootDomain }: { app: Application; rootDomain: string }) {
  const d = app.draft ?? {};
  const suggested = (app.preferredSubdomain || app.orgName.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "").slice(0, 40);
  return (
    <>
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="o-name" className="block">Name on the website</Label>
        <Input id="o-name" name="name" defaultValue={d.name || app.orgName} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="o-short" className="block">Short name</Label>
        <Input id="o-short" name="shortName" defaultValue={d.shortName || app.orgName.split(" ")[0]} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="o-cc" className="block">Country code</Label>
        <Input id="o-cc" name="countryCode" maxLength={2} placeholder="UG" defaultValue={d.countryCode} />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="o-summary" className="block">One-sentence summary</Label>
        <Textarea id="o-summary" name="summary" maxLength={400} className="min-h-20" defaultValue={d.summary || app.mission.split(". ")[0]} />
      </div>
    </div>

    <fieldset className="space-y-3">
      <legend className="text-[15px] font-semibold">Template they chose</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {templates.map((t) => (
          <label key={t.id} className={`flex items-center gap-2 border-[1.5px] border-input px-3 py-2.5 text-[15px] has-[:checked]:border-ink has-[:checked]:bg-highlight ${t.available ? "" : "opacity-50"}`}>
            <input type="radio" name="template" value={t.id} defaultChecked={t.id === (d.template || "newsprint")} disabled={!t.available} className="accent-[var(--primary)]" />
            {t.name}
          </label>
        ))}
      </div>
    </fieldset>

    <div className="space-y-2">
      <Label htmlFor="o-sub" className="block">Web address</Label>
      <div className="flex">
        <Input id="o-sub" name="subdomain" required defaultValue={d.subdomain || suggested} pattern="[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?" className="rounded-r-none" autoCapitalize="none" spellCheck={false} />
        <span className="inline-flex shrink-0 items-center border-[1.5px] border-l-0 border-input bg-secondary px-3 text-[15px] text-muted-foreground">.{rootDomain}</span>
      </div>
    </div>
    <div className="space-y-2">
      <Label htmlFor="o-domain" className="block">Their own domain <span className="font-normal text-muted-foreground">(optional)</span></Label>
      <Input id="o-domain" name="customDomain" defaultValue={d.customDomain ?? app.ownDomain ?? ""} placeholder="yourcharity.org" autoCapitalize="none" spellCheck={false} />
    </div>

    <fieldset className="space-y-3">
      <legend className="text-[15px] font-semibold">Mobile money they can receive</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {providerOptions.map((p) => (
          <label key={p} className="flex items-center gap-2 text-[15px]">
            <input type="checkbox" name="mobileMoney" value={p} defaultChecked={d.mobileMoney?.includes(p)} className="size-4 accent-[var(--primary)]" /> {p}
          </label>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-[120px_minmax(0,1fr)]">
        <div className="space-y-2">
          <Label htmlFor="o-cur" className="block">Currency</Label>
          <Select id="o-cur" name="currency" defaultValue={d.currency || "UGX"}>
            {["UGX", "KES", "TZS", "RWF", "GHS", "NGN", "ZAR", "USD"].map((c) => <option key={c}>{c}</option>)}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="o-payout" className="block">Payout account <span className="font-normal text-muted-foreground">(as confirmed on the call)</span></Label>
          <Input id="o-payout" name="payoutDetails" defaultValue={d.payoutDetails} placeholder="e.g. MTN MoMo merchant code, registered to the organization" />
        </div>
      </div>
    </fieldset>

    <div className="space-y-2">
      <Label htmlFor="o-notes" className="block">Interview notes <span className="font-normal text-muted-foreground">(private to Givehall)</span></Label>
      <Textarea id="o-notes" name="interviewNotes" defaultValue={d.interviewNotes} className="min-h-24" placeholder="Who you spoke with, what you checked, anything to follow up." />
    </div>

    <div className="space-y-2">
      <Label htmlFor="o-email" className="block">Send the invite to</Label>
      <Input id="o-email" name="inviteEmail" type="email" required defaultValue={d.inviteEmail || app.email} />
    </div>

    </>
  );
}

/** Owner only: the final yes. Creates the organization, the website and the sign-in. */
export function OnboardForm({ app, rootDomain }: { app: Application; rootDomain: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(approveAndOnboard, {});
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="applicationId" value={app.id} />
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        {app.draft
          ? `${app.recommendation?.by ?? "Your team"} filled these in after the onboarding call. Check them, change anything, then approve.`
          : "Fill this in during or after the onboarding call."}{" "}
        Approving creates their account and website, and emails them a sign-in link.
      </p>
      <OnboardFields app={app} rootDomain={rootDomain} />
      <div className="space-y-3 border-t-[3px] border-ink pt-5">
        <FormMessage state={state} />
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Approving…" : "Give final approval and send invite"}</Button>
      </div>
    </form>
  );
}

const checkItems = [
  ["references", "Spoke to at least one reference"],
  ["registration", "Registration checked (or a good reason it isn't registered)"],
  ["call", "Had a video or phone call with them"],
] as const;

/**
 * Volunteers and staff: tick the checks and recommend. Staff also prepare the onboarding
 * details so the owner only has to check and approve.
 */
export function RecommendForm({ app, rootDomain, withOnboarding }: { app: Application; rootDomain: string; withOnboarding: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(recommendApplication, {});
  const [decision, setDecision] = useState<"approve" | "decline">(app.recommendation?.decision ?? "approve");
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="applicationId" value={app.id} />
      <fieldset className="space-y-2">
        <legend className="mb-1 text-[15px] font-semibold">Checks</legend>
        {checkItems.map(([k, label]) => (
          <label key={k} className="flex items-start gap-2 text-[15px]">
            <input type="checkbox" name={`check_${k}`} defaultChecked={app.checks?.[k]} className="mt-1 size-4 accent-[var(--primary)]" /> {label}
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-[15px] font-semibold">Your recommendation</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["approve", "decline"] as const).map((v) => (
            <label key={v} className="flex items-center gap-2 border-[1.5px] border-input px-3 py-2.5 text-[15px] has-[:checked]:border-ink has-[:checked]:bg-highlight">
              <input type="radio" name="decision" value={v} checked={decision === v} onChange={() => setDecision(v)} className="accent-[var(--primary)]" />
              {v === "approve" ? "Approve" : "Decline"}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="r-reason" className="block">Why, in a sentence or two</Label>
        <Textarea id="r-reason" name="reason" required className="min-h-20" defaultValue={app.recommendation?.reason}
          placeholder="e.g. References confirmed, registration checks out, good call with the director." />
      </div>

      {withOnboarding && decision === "approve" && (
        <div className="space-y-6 border-t border-border pt-6">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Fill in what you agreed on the onboarding call. Nothing is created yet: the owner checks it and gives the final approval.
          </p>
          <OnboardFields app={app} rootDomain={rootDomain} />
        </div>
      )}

      <div className="space-y-3 border-t-[3px] border-ink pt-5">
        <FormMessage state={state} />
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Sending…" : "Send to the owner for approval"}</Button>
      </div>
    </form>
  );
}

/** Add a volunteer (owner or staff) or an approver (owner only) to an application. */
export function AssignForm({ applicationId, kind, options }: { applicationId: string; kind: "volunteer" | "approver"; options: { userId: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setAssignment, {});
  const id = `as-${kind}`;
  if (!options.length) return <p className="text-[14px] text-muted-foreground">{kind === "volunteer" ? "Every volunteer is already on this one, or there are none yet. Add volunteers on Team & activity." : "No other staff to add. Add staff on Team & activity."}</p>;
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="applicationId" value={applicationId} />
      <input type="hidden" name="kind" value={kind} />
      <div className="min-w-48 flex-1 space-y-1">
        <Label htmlFor={id} className="block text-[14px]">{kind === "volunteer" ? "Assign a volunteer" : "Let a staff member approve this"}</Label>
        <Select id={id} name="userId" defaultValue="">
          <option value="" disabled>Choose…</option>
          {options.map((o) => <option key={o.userId} value={o.userId}>{o.name}</option>)}
        </Select>
      </div>
      <Button type="submit" variant="outline" disabled={pending}>{kind === "volunteer" ? "Assign" : "Delegate"}</Button>
      <FormMessage state={state} />
    </form>
  );
}

export function UnassignForm({ applicationId, kind, userId, name }: { applicationId: string; kind: "volunteer" | "approver"; userId: string; name: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setAssignment, {});
  return (
    <form action={action} className="inline-flex items-center gap-2">
      <input type="hidden" name="applicationId" value={applicationId} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="remove" value="1" />
      <button type="submit" disabled={pending} className="text-[13px] font-semibold text-primary hover:underline" aria-label={`Remove ${name}`}>Remove</button>
      {state.message && <span className="text-[13px] text-muted-foreground">{state.message}</span>}
    </form>
  );
}

/** Owner: send a recommended application back to review with a question. */
export function ReturnForm({ applicationId }: { applicationId: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(returnApplication, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="applicationId" value={applicationId} />
      <Label htmlFor="question" className="block">What should be checked first?</Label>
      <Textarea id="question" name="question" className="min-h-20" placeholder="e.g. Can we speak to the district office ourselves before we approve?" />
      <FormMessage state={state} />
      <Button type="submit" variant="outline" disabled={pending}>Send back to review</Button>
    </form>
  );
}

export function StatusForm({ slug, status }: { slug: string; status: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setOrgStatus, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      {status !== "live" && <Button type="submit" name="status" value="live" size="sm" disabled={pending}>Publish site</Button>}
      {status === "live" && <Button type="submit" name="status" value="paused" size="sm" variant="outline" disabled={pending}>Pause site</Button>}
      {state.message && <span className="text-[13px] text-muted-foreground">{state.message}</span>}
    </form>
  );
}

/* ---------------- organization oversight ---------------- */

export function EditOrgForm({
  org,
  priv,
}: {
  org: { slug: string; name: string; shortName: string; city: string; country: string; summary: string; story: string; template: string; isPilot?: boolean; customDomain?: { host: string; status: string } };
  priv: { payoutDetails?: string; interviewNotes?: string };
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(editOrgDetails, {});
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="slug" value={org.slug} />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-name" className="block">Name</Label><Input id="e-name" name="name" defaultValue={org.name} required /></div>
        <div className="space-y-2"><Label htmlFor="e-short" className="block">Short name</Label><Input id="e-short" name="shortName" defaultValue={org.shortName} /></div>
        <div className="space-y-2"><Label htmlFor="e-tpl" className="block">Template</Label>
          <Select id="e-tpl" name="template" defaultValue={org.template}>{templates.map((t) => <option key={t.id} value={t.id} disabled={!t.available}>{t.name}{t.available ? "" : " (coming soon)"}</option>)}</Select>
        </div>
        <div className="space-y-2"><Label htmlFor="e-city" className="block">Town or city</Label><Input id="e-city" name="city" defaultValue={org.city} /></div>
        <div className="space-y-2"><Label htmlFor="e-country" className="block">Country</Label><Input id="e-country" name="country" defaultValue={org.country} /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-sum" className="block">Summary</Label><Textarea id="e-sum" name="summary" defaultValue={org.summary} className="min-h-20" /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-story" className="block">Story</Label><Textarea id="e-story" name="story" defaultValue={org.story} /></div>
        <div className="space-y-2"><Label htmlFor="e-domain" className="block">Their own domain</Label><Input id="e-domain" name="customDomain" defaultValue={org.customDomain?.host ?? ""} autoCapitalize="none" spellCheck={false} /></div>
        <div className="space-y-2"><Label htmlFor="e-dstatus" className="block">Domain status</Label>
          <Select id="e-dstatus" name="customDomainStatus" defaultValue={org.customDomain?.status ?? "pending"}>
            <option value="pending">Pending (DNS not checked yet)</option>
            <option value="active">Active (checked, serving their site)</option>
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-payout" className="block">Payout account <span className="font-normal text-muted-foreground">(private)</span></Label><Input id="e-payout" name="payoutDetails" defaultValue={priv.payoutDetails ?? ""} /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="e-notes" className="block">Interview notes <span className="font-normal text-muted-foreground">(private)</span></Label><Textarea id="e-notes" name="interviewNotes" defaultValue={priv.interviewNotes ?? ""} className="min-h-24" /></div>
      </div>
      <label className="flex items-center gap-2 text-[15px]"><input type="checkbox" name="isPilot" defaultChecked={org.isPilot} className="size-4 accent-[var(--primary)]" /> Pilot partner</label>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save details"}</Button>
    </form>
  );
}

export function HideUpdateForm({ slug, updateId, title, hidden }: { slug: string; updateId: string; title: string; hidden?: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setUpdateHidden, {});
  return (
    <form action={action} className="mt-2 flex flex-wrap items-center gap-3">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="updateId" value={updateId} />
      <input type="hidden" name="title" value={title} />
      <input type="hidden" name="hide" value={hidden ? "0" : "1"} />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>{hidden ? "Show again" : "Hide from their website"}</Button>
      {state.message && <span className="text-[13px] text-muted-foreground">{state.message}</span>}
    </form>
  );
}

export function OrgAccountInviteForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(inviteOrgAccount, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="slug" value={slug} />
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px_150px]">
        <div className="space-y-1"><Label htmlFor="oa-email" className="block">Email</Label><Input id="oa-email" name="email" type="email" required /></div>
        <div className="space-y-1"><Label htmlFor="oa-title" className="block">Title</Label>
          <Select id="oa-title" name="title" defaultValue="Secretary">{orgTitles.map((t) => <option key={t}>{t}</option>)}</Select>
        </div>
        <div className="space-y-1"><Label htmlFor="oa-role" className="block">Access</Label>
          <Select id="oa-role" name="role" defaultValue="member"><option value="main">Main contact</option><option value="member">Member</option></Select>
        </div>
      </div>
      <FormMessage state={state} />
      <Button type="submit" variant="outline" disabled={pending}>Send sign-in link</Button>
    </form>
  );
}

/** Account recovery: replace a lost or hacked email after checking who they are. */
export function ReplaceEmailForm({ slug, accounts }: { slug: string; accounts: { userId: string; email: string }[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(replaceOrgEmail, {});
  const [userId, setUserId] = useState(accounts[0]?.userId ?? "");
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="oldEmail" value={accounts.find((a) => a.userId === userId)?.email ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1"><Label htmlFor="re-old" className="block">Lost or hacked email</Label>
          <Select id="re-old" name="userId" value={userId} onChange={(e) => setUserId(e.target.value)}>
            {accounts.map((a) => <option key={a.userId} value={a.userId}>{a.email}</option>)}
          </Select>
        </div>
        <div className="space-y-1"><Label htmlFor="re-new" className="block">New email</Label><Input id="re-new" name="newEmail" type="email" required /></div>
      </div>
      <label className="flex items-start gap-2 text-[14px]">
        <input type="checkbox" name="checked" required className="mt-1" />
        <span>I checked who they are, for example on a video call or against their application and registration documents.</span>
      </label>
      <FormMessage state={state} />
      <Button type="submit" variant="outline" disabled={pending || !accounts.length}>Replace and sign out the old email</Button>
    </form>
  );
}

export function FreezeForm({ slug, frozen }: { slug: string; frozen: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setOrgFrozen, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="freeze" value={frozen ? "0" : "1"} />
      {!frozen && (
        <div className="space-y-1"><Label htmlFor="fz-reason" className="block">Reason</Label>
          <Input id="fz-reason" name="reason" required maxLength={300} placeholder="e.g. Director reports their email was hacked" />
        </div>
      )}
      <FormMessage state={state} />
      <Button type="submit" variant={frozen ? "default" : "outline"} disabled={pending}>{frozen ? "Unfreeze" : "Freeze account"}</Button>
    </form>
  );
}

export function PayoutDecisionForm({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(decidePayoutChange, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      <Button type="submit" name="apply" value="0" size="sm" disabled={pending}>Cancel change</Button>
      <Button type="submit" name="apply" value="1" size="sm" variant="outline" disabled={pending}>Apply now</Button>
      {state.message && <span className="text-[13px] text-muted-foreground">{state.message}</span>}
    </form>
  );
}

export function RemoveOrgAccountForm({ slug, userId, email }: { slug: string; userId: string; email: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(removeOrgAccount, {});
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="email" value={email} />
      <button type="submit" disabled={pending} className="text-[13px] font-semibold text-primary hover:underline">Remove</button>
      {state.message && <span className="text-[13px] text-muted-foreground">{state.message}</span>}
    </form>
  );
}

/* ---------------- Givehall team ---------------- */

export function InviteTeammateForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(inviteTeammate, {});
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_150px]">
        <div className="space-y-1"><Label htmlFor="tm-name" className="block">Name</Label><Input id="tm-name" name="name" required /></div>
        <div className="space-y-1"><Label htmlFor="tm-email" className="block">Email</Label><Input id="tm-email" name="email" type="email" required /></div>
        <div className="space-y-1"><Label htmlFor="tm-role" className="block">Role</Label>
          <Select id="tm-role" name="role" defaultValue="volunteer"><option value="owner">Owner</option><option value="staff">Staff</option><option value="volunteer">Volunteer</option></Select>
        </div>
      </div>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>Add to the team</Button>
    </form>
  );
}

export function TeammateRoleForm({ userId, name, role }: { userId: string; name: string; role: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(changeTeammate, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="name" value={name} />
      <label htmlFor={`r-${userId}`} className="sr-only">Role for {name}</label>
      <Select id={`r-${userId}`} name="role" defaultValue={role} className="h-9 w-auto py-0 text-[14px]">
        <option value="owner">Owner</option><option value="staff">Staff</option><option value="volunteer">Volunteer</option><option value="remove">Remove from team</option>
      </Select>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>Apply</Button>
      {state.message && <span className="text-[13px] text-muted-foreground">{state.message}</span>}
    </form>
  );
}
