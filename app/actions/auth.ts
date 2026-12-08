"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { platformUrl } from "@/lib/domains";
import { createClient } from "@/lib/supabase/server";

export type SignInState = { sent?: boolean; message?: string };

/**
 * Email sign-in link. shouldCreateUser:false means an email that isn't already
 * an approved member (or admin) gets no account: there is no public sign-up.
 */
export async function requestSignInLink(_prev: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { message: "Please enter the email address we invited." };
  if (isDemo) return { message: "Demo mode: email sign-in is switched off. Use a demo account below." };

  const sb = await createClient();
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: platformUrl("/auth/confirm?next=/dashboard") },
  });
  // An unknown email gets the same answer as a known one, so nobody can probe who is a member.
  // Other failures (too many emails, outages) are shown so a real member isn't left waiting.
  if (error && error.code !== "signup_disabled" && error.code !== "otp_disabled") {
    console.error("sign-in link failed", error.code, error.message);
    if (error.status === 429 || error.code === "over_email_send_rate_limit")
      return { message: "Too many sign-in emails were sent in the last hour. Please wait a little and try again." };
    return { message: "We couldn't send the sign-in email just now. Please try again in a few minutes." };
  }
  return { sent: true };
}

/** Demo mode only: pretend to sign in as a member organization or as the admin. */
export async function demoSignIn(form: FormData) {
  if (!isDemo) redirect("/sign-in");
  const as = String(form.get("as") ?? "");
  const team = ["admin", "admin:staff", "admin:volunteer"].includes(as);
  const value = team ? as : `member:${as}`;
  (await cookies()).set(DEMO_COOKIE, value, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  redirect(as === "admin:volunteer" ? "/admin/applications" : team ? "/admin" : "/dashboard");
}

export async function signOut() {
  if (isDemo) (await cookies()).delete(DEMO_COOKIE);
  else await (await createClient()).auth.signOut();
  redirect("/sign-in");
}
