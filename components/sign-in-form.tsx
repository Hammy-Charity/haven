"use client";

import { useActionState } from "react";
import { requestSignInLink, type SignInState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";

export function SignInForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(requestSignInLink, {});
  if (state.sent) {
    return (
      <div className="border-y-[3px] border-ink py-6" role="status">
        <h2 className="text-[28px] font-semibold">Check your email.</h2>
        <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">
          If that address belongs to a Givehall member, a sign-in link is on its way. It works once and expires after an
          hour. Nothing arrived? Check your spam folder, or write to us.
        </p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email" className="block">Email address</Label>
        <p className="text-sm text-muted-foreground">Use the address your invitation was sent to.</p>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      {state.message && <p role="status" className="border-l-[3px] border-primary pl-3 text-[14px] text-primary">{state.message}</p>}
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </Button>
    </form>
  );
}
