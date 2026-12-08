"use client";

import { useActionState, useEffect, useState } from "react";
import { submitApplication, type ApplyState } from "@/app/actions/applications";
import { VerifiedStamp } from "@/components/verified-badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { rootDomain } from "@/lib/domains";

const orgTypes = [
  "Community group",
  "Charity",
  "Foundation",
  "Children's home",
  "School or library",
  "Faith-based organization",
  "Other",
];

const needs = [
  "A website",
  "Sharing photo updates",
  "Receiving donations",
  "Finding volunteers",
];

/** Application form: saves through a Server Action (Supabase) and emails you an alert (Resend). */
export function ApplyForm() {
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, { ok: false });
  const [dismissed, setDismissed] = useState<ApplyState | null>(null);
  const [formKey, setFormKey] = useState(0);
  const done = state.ok && state !== dismissed;

  useEffect(() => {
    if (state.ok) window.scrollTo({ top: 0 });
  }, [state]);

  if (done) {
    return (
      <div className="border-y-[3px] border-ink py-8 sm:py-10" role="status">
        <VerifiedStamp className="size-24" date="RECEIVED" />
        <h2 className="mt-6 text-[36px] leading-[1.05] font-semibold tracking-[-0.02em]">Thank you. Your application is in.</h2>
        <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
          We have received the application for <strong className="text-foreground">{state.orgName}</strong>. A confirmation
          will go to <strong className="text-foreground break-all">{state.email}</strong>.
        </p>
        {state.demo && <p className="mt-3 inline-block bg-highlight px-2 py-1 text-[13px]">Demo mode: nothing was saved or emailed.</p>}
        <h3 className="mt-8 font-display text-[24px] font-semibold">What happens next</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[16px] leading-relaxed text-muted-foreground">
          <li>We read your application ourselves.</li>
          <li>We contact you by email or WhatsApp to arrange a short conversation.</li>
          <li>If approved, you receive the Verified badge and we help you set up your website.</li>
        </ol>
        <Button variant="outline" className="mt-8" onClick={() => { setDismissed(state); setFormKey((k) => k + 1); }}>
          Submit another application
        </Button>
      </div>
    );
  }

  return (
    <form action={action} key={formKey} className="space-y-10">
      {/* Honeypot for spam bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Leave this empty <input name="website_url" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <fieldset className="space-y-5">
        <legend className="rule-heavy w-full pt-4 font-display text-[30px] font-semibold tracking-[-0.015em]">About your organization</legend>
        <Field id="orgName" label="Organization name" required>
          <Input id="orgName" name="orgName" required autoComplete="organization" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="country" label="Country" required>
            <Input id="country" name="country" required autoComplete="country-name" />
          </Field>
          <Field id="city" label="Town or city" required>
            <Input id="city" name="city" required autoComplete="address-level2" />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="orgType" label="Type of organization" required>
            <Select id="orgType" name="orgType" required defaultValue="">
              <option value="" disabled>Choose one</option>
              {orgTypes.map((t) => <option key={t}>{t}</option>)}
            </Select>
          </Field>
          <Field id="founded" label="Year started" hint="Optional">
            <Input id="founded" name="founded" inputMode="numeric" pattern="(19|20)[0-9]{2}" placeholder="e.g. 2018" />
          </Field>
        </div>
        <Field id="registration" label="Registration number" hint="Optional. Not registered yet? Leave it blank and tell us below who can vouch for your work.">
          <Input id="registration" name="registration" />
        </Field>
        <Field id="mission" label="What does your organization do?" hint="Who you serve, what you do each week or month, and what difference it makes." required>
          <Textarea id="mission" name="mission" required minLength={40} />
        </Field>
        <Field id="references" label="Who can vouch for your work?" hint="Optional. For example a local leader, school, church, mosque or partner organization, with a phone number or email.">
          <Textarea id="references" name="references" className="min-h-24" />
        </Field>
        <Field id="links" label="Existing website or social media" hint="Optional. Facebook, Instagram, WhatsApp channel or anything else.">
          <Input id="links" name="links" />
        </Field>
        <Field id="subdomain" label="Preferred web address" hint="Optional. Letters, numbers and hyphens. We confirm the final address when you are approved.">
          <div className="flex items-stretch">
            <Input
              id="subdomain"
              name="subdomain"
              pattern="[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?"
              placeholder="yourname"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => (e.currentTarget.value = e.currentTarget.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              className="rounded-r-none"
            />
            <span className="inline-flex shrink-0 items-center border-[1.5px] border-l-0 border-input bg-secondary px-3 text-[15px] text-muted-foreground">
              .{rootDomain}
            </span>
          </div>
        </Field>
        <Field id="ownDomain" label="Do you already own a domain?" hint="Optional. For example yourcharity.org. We can connect it for you.">
          <Input id="ownDomain" name="ownDomain" placeholder="yourcharity.org" autoCapitalize="none" spellCheck={false} />
        </Field>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="rule-heavy w-full pt-4 font-display text-[30px] font-semibold tracking-[-0.015em]">Your contact details</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="contactName" label="Your full name" required>
            <Input id="contactName" name="contactName" required autoComplete="name" />
          </Field>
          <Field id="role" label="Your role" hint="For example director, founder, volunteer">
            <Input id="role" name="role" autoComplete="organization-title" />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="email" label="Email address" required>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </Field>
          <Field id="phone" label="Phone or WhatsApp number" required hint="Include your country code, e.g. +256">
            <Input id="phone" name="phone" type="tel" required autoComplete="tel" />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="rule-heavy w-full pt-4 font-display text-[30px] font-semibold tracking-[-0.015em]">What would help you most?</legend>
        <p className="text-[15px] text-muted-foreground">Choose any that apply.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {needs.map((n) => (
            <label key={n} className="flex min-h-12 cursor-pointer items-center gap-3 border-[1.5px] border-input bg-card px-4 text-[16px] has-[:checked]:border-ink has-[:checked]:bg-highlight has-[:checked]:text-highlight-foreground">
              <input type="checkbox" name="needs" value={n} className="size-5 accent-[var(--primary)]" />
              {n}
            </label>
          ))}
        </div>
        <Field id="heard" label="How did you hear about Givehall?" hint="Optional">
          <Input id="heard" name="heard" />
        </Field>
      </fieldset>

      <div className="space-y-6 border-t-[3px] border-ink pt-8">
        <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed">
          <input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0 accent-[var(--primary)]" />
          <span>
            I confirm these details are true and I agree that Givehall may contact me and check them as part of the review.
            <span className="text-destructive" aria-hidden="true"> *</span>
          </span>
        </label>
        {state.message && !state.ok && (
          <p role="alert" className="border-l-[3px] border-primary pl-3 text-[15px] text-primary">{state.message}</p>
        )}
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
          {pending ? "Sending…" : "Send application"}
        </Button>
      </div>
    </form>
  );
}

function Field({ id, label, hint, required, children }: { id: string; label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="block">
        {label}
        {required && <span className="text-destructive" aria-hidden="true"> *</span>}
      </Label>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      {children}
    </div>
  );
}
