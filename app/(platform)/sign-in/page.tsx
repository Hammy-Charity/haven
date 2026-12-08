import type { Metadata } from "next";
import Link from "next/link";
import { demoSignIn } from "@/app/actions/auth";
import { Container, Kicker } from "@/components/section";
import { SignInForm } from "@/components/sign-in-form";
import { organizations } from "@/data/organizations";
import { isDemo } from "@/lib/env";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Member sign in", robots: { index: false } };

export default async function SignInPage(props: PageProps<"/sign-in">) {
  const sp = await props.searchParams;
  const me = await getSession();
  if (me) redirect(me.kind === "admin" ? "/admin" : "/dashboard");
  const linkError = sp.error === "link";

  return (
    <Container className="grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <Kicker>Member sign in</Kicker>
        <h1 className="mt-5 text-[42px] leading-[1.02] font-semibold tracking-[-0.025em] sm:text-[56px]">Welcome back.</h1>
        <p className="mt-4 max-w-lg text-[18px] leading-relaxed text-muted-foreground">
          Sign in to see your donations and visitors, post updates and edit your website. No password needed: we email
          you a link. The Givehall team signs in here too, and we take each person to the right place.
        </p>
        {linkError && (
          <p className="mt-6 border-l-[3px] border-primary pl-3 text-[15px] text-primary">
            That sign-in link has expired or was already used. Ask for a new one below.
          </p>
        )}
        <div className="mt-8 max-w-md">
          <SignInForm />
        </div>
      </div>

      <aside className="space-y-8 lg:pt-16">
        <div className="border-t border-border pt-4">
          <h2 className="text-[24px] font-semibold">Not a member yet?</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            Accounts are created by our team when an organization is approved, so there is no sign-up form. Start with an
            application and we will set up your account with you.
          </p>
          <Link href="/apply" className="mt-3 inline-block font-semibold text-primary hover:underline">Apply to join →</Link>
        </div>

        {isDemo && (
          <div className="bg-highlight p-5 text-highlight-foreground">
            <h2 className="text-[22px] font-semibold">Try the demo</h2>
            <p className="mt-1 text-[14px]">Sample data only. Open the dashboard as:</p>
            <form action={demoSignIn} className="mt-4 flex flex-col gap-2">
              {organizations.map((o) => (
                <button key={o.slug} name="as" value={o.slug} className="flex h-11 items-center justify-between rounded-[4px] border-[1.5px] border-[#141414] bg-white px-4 text-left text-[15px] font-semibold hover:bg-[#141414] hover:text-white">
                  {o.name} <span aria-hidden="true">→</span>
                </button>
              ))}
              <p className="mt-3 text-[14px] font-semibold">Or the Givehall team as:</p>
              {[["admin", "Owner (you)"], ["admin:staff", "Staff member"], ["admin:volunteer", "Volunteer"]].map(([v, label]) => (
                <button key={v} name="as" value={v} className="flex h-11 items-center justify-between rounded-[4px] bg-night px-4 text-left text-[15px] font-semibold text-white hover:bg-primary">
                  {label} <span aria-hidden="true">→</span>
                </button>
              ))}
            </form>
          </div>
        )}
      </aside>
    </Container>
  );
}
