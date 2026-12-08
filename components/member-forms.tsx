"use client";

import { useActionState } from "react";
import { cancelPayoutChange, invitePerson, makeMainContact, postUpdate, removePerson, requestPayoutChange, saveSettings, type ActionState } from "@/app/actions/member";
import { FormMessage } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { orgTitles } from "@/lib/types";
import { templates } from "@/data/templates";

export function UpdateForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(postUpdate, {});
  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="u-title" className="block">Headline</Label>
        <Input id="u-title" name="title" required minLength={3} maxLength={120} placeholder="e.g. New shelf for younger readers" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="u-body" className="block">What happened?</Label>
        <Textarea id="u-body" name="body" required maxLength={2000} placeholder="A few sentences is plenty. Who was there, what changed, what's next?" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="u-photo" className="block">Photo <span className="font-normal text-muted-foreground">(optional, under 5 MB)</span></Label>
        <input id="u-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-[15px] file:mr-4 file:h-11 file:border-2 file:border-ink file:bg-transparent file:px-4 file:font-semibold" />
        <p className="text-[13px] text-muted-foreground">Only share photos of people who have agreed, and never of children without a parent&apos;s or guardian&apos;s permission.</p>
      </div>
      <FormMessage state={state} />
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Posting…" : "Post update"}</Button>
    </form>
  );
}

type SettingsDefaults = {
  summary: string;
  story: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  template: string;
  customDomain: string;
};

export function SettingsForm({ defaults }: { defaults: SettingsDefaults }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSettings, {});
  return (
    <form action={action} className="space-y-10">
      <fieldset className="space-y-5">
        <legend className="rule-heavy w-full pt-3 font-display text-[24px] font-semibold">Your story</legend>
        <div className="space-y-2">
          <Label htmlFor="s-summary" className="block">One-sentence summary</Label>
          <p className="text-sm text-muted-foreground">Shown in the Givehall directory and at the top of your site.</p>
          <Textarea id="s-summary" name="summary" maxLength={400} defaultValue={defaults.summary} className="min-h-20" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="s-story" className="block">Who you are and what you do</Label>
          <Textarea id="s-story" name="story" defaultValue={defaults.story} className="min-h-44" />
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="rule-heavy w-full pt-3 font-display text-[24px] font-semibold">Contact details</legend>
        <p className="text-sm text-muted-foreground">These appear on your website. Leave any blank to hide it.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="s-email" className="block">Email</Label><Input id="s-email" name="email" type="email" defaultValue={defaults.email} /></div>
          <div className="space-y-2"><Label htmlFor="s-phone" className="block">Phone</Label><Input id="s-phone" name="phone" type="tel" defaultValue={defaults.phone} /></div>
          <div className="space-y-2"><Label htmlFor="s-wa" className="block">WhatsApp</Label><Input id="s-wa" name="whatsapp" type="tel" defaultValue={defaults.whatsapp} /></div>
          <div className="space-y-2"><Label htmlFor="s-addr" className="block">Where to find you</Label><Input id="s-addr" name="address" defaultValue={defaults.address} /></div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="rule-heavy w-full pt-3 font-display text-[24px] font-semibold">Template</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {templates.map((t) => (
            <label key={t.id} className={`flex cursor-pointer flex-col border-[1.5px] p-4 has-[:checked]:border-ink has-[:checked]:bg-highlight has-[:checked]:text-highlight-foreground ${t.available ? "border-input" : "cursor-not-allowed border-dashed border-input opacity-60"}`}>
              <span className="flex items-center gap-2 font-semibold">
                <input type="radio" name="template" value={t.id} defaultChecked={defaults.template === t.id} disabled={!t.available} className="size-4 accent-[var(--primary)]" />
                {t.name}
              </span>
              <span className="mt-1 text-[14px] leading-snug">{t.description}</span>
              {!t.available && <span className="mt-2 text-[12px] font-bold">Coming soon</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="rule-heavy w-full pt-3 font-display text-[24px] font-semibold">Your own domain</legend>
        <div className="space-y-2">
          <Label htmlFor="s-domain" className="block">Domain you own <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="s-domain" name="customDomain" placeholder="www.yourcharity.org" defaultValue={defaults.customDomain} autoCapitalize="none" spellCheck={false} />
          <p className="text-[14px] leading-relaxed text-muted-foreground">
            After saving, add one record at the company you bought the domain from: type <strong>CNAME</strong>, name{" "}
            <strong>www</strong>, pointing to the address we email you. We check it and switch it on, usually within a day.
          </p>
        </div>
      </fieldset>

      <div className="space-y-4 border-t-[3px] border-ink pt-6">
        <FormMessage state={state} />
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
      </div>
    </form>
  );
}

/* ---------------- people and account safety ---------------- */

export function InvitePersonForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(invitePerson, {});
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
        <div className="space-y-1"><Label htmlFor="p-email" className="block">Their email</Label><Input id="p-email" name="email" type="email" required /></div>
        <div className="space-y-1"><Label htmlFor="p-title" className="block">Title</Label>
          <Select id="p-title" name="title" defaultValue="Secretary">{orgTitles.map((t) => <option key={t}>{t}</option>)}</Select>
        </div>
      </div>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add and send sign-in link"}</Button>
    </form>
  );
}

export function PersonActions({ userId, email, self, canManage }: { userId: string; email: string; self: boolean; canManage: boolean }) {
  const [rState, remove, rPending] = useActionState<ActionState, FormData>(removePerson, {});
  const [mState, makeMain, mPending] = useActionState<ActionState, FormData>(makeMainContact, {});
  const msg = rState.message ?? mState.message;
  return (
    <div className="flex flex-wrap items-center gap-3 text-[13px]">
      {canManage && !self && (
        <form action={makeMain}><input type="hidden" name="userId" value={userId} />
          <button type="submit" disabled={mPending} className="font-semibold text-foreground hover:underline">Make main contact</button></form>
      )}
      {(canManage || self) && (
        <form action={remove} onSubmit={(e) => { if (!confirm(self ? "Leave this organization? You won't be able to sign in." : `Remove ${email}? They will be signed out.`)) e.preventDefault(); }}>
          <input type="hidden" name="userId" value={userId} />
          <button type="submit" disabled={rPending} className="font-semibold text-primary hover:underline">{self ? "Leave" : "Remove"}</button>
        </form>
      )}
      {msg && <span className="text-muted-foreground">{msg}</span>}
    </div>
  );
}

export function PayoutRequestForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(requestPayoutChange, {});
  return (
    <form action={action} className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="po-new" className="block">New payout account</Label>
        <Input id="po-new" name="payout" required minLength={5} maxLength={500} placeholder="e.g. MTN MoMo merchant code, registered to the organization" />
      </div>
      <FormMessage state={state} />
      <Button type="submit" variant="outline" disabled={pending}>Request the change</Button>
    </form>
  );
}

export function CancelPayoutForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(cancelPayoutChange, {});
  return (
    <form action={action} className="space-y-2">
      <Button type="submit" size="sm" disabled={pending}>Cancel this change</Button>
      <FormMessage state={state} />
    </form>
  );
}
