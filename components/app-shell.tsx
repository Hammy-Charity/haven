import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { NavTabs } from "@/components/nav-tabs";
import { Container } from "@/components/section";

/** Chrome for the signed-in areas: member dashboard and admin. */
export function AppShell({
  label,
  title,
  meta,
  nav,
  actions,
  demo,
  children,
}: {
  label: string;
  title: string;
  meta?: React.ReactNode;
  nav: { href: string; label: string }[];
  actions?: React.ReactNode;
  demo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      {demo && (
        <p className="bg-highlight px-4 py-2 text-center text-[13px] text-highlight-foreground print:hidden">
          Demo mode with sample data. Nothing you do here is saved or sent.
        </p>
      )}
      <header className="border-b-[3px] border-ink print:hidden">
        <Container className="flex h-14 items-center justify-between gap-4 lg:max-w-7xl">
          <Link href="/" className="flex items-baseline gap-3">
            <Logo className="text-[24px]" />
            <span className="hidden text-[13px] font-bold text-primary sm:inline">{label}</span>
          </Link>
          <div className="flex items-center gap-4 text-[14px]">
            {actions}
            <form action={signOut}>
              <button type="submit" className="h-9 font-semibold text-muted-foreground hover:text-foreground">Sign out</button>
            </form>
          </div>
        </Container>
      </header>
      <Container className="w-full flex-1 lg:grid lg:max-w-7xl lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
        <aside className="print:hidden lg:border-r lg:border-border lg:pr-6">
          <div className="lg:sticky lg:top-0 lg:pt-10">
            <p className="hidden pb-3 text-[12px] font-bold tracking-wide text-muted-foreground uppercase lg:block">Menu</p>
            <NavTabs items={nav} />
          </div>
        </aside>
        <main id="main" className="min-w-0">
          <div className="pt-6 pb-1 sm:pt-8">
            <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.02em] sm:text-[40px]">{title}</h1>
            {meta && <div className="mt-1 text-[14px] text-muted-foreground">{meta}</div>}
          </div>
          <div className="py-8 sm:py-10">{children}</div>
        </main>
      </Container>
      <footer className="border-t border-border py-6 text-center text-[13px] text-muted-foreground print:hidden">
        Need help? Write to us and a person will answer.
      </footer>
    </>
  );
}

/** A labelled panel inside the dashboards. */
export function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="flex items-baseline justify-between gap-4 border-t-[3px] border-ink pt-3">
        <h2 className="text-[22px] font-semibold tracking-[-0.01em]">{title}</h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** A headline number. */
export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="border-t border-ink pt-3">
      <p className="text-[13px] font-semibold text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-[34px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{value}</p>
      {note && <p className="mt-1.5 text-[13px] text-muted-foreground">{note}</p>}
    </div>
  );
}

/** Result message under a form. */
export function FormMessage({ state }: { state: { ok?: boolean; message?: string } }) {
  if (!state.message) return null;
  return (
    <p role="status" className={state.ok ? "bg-highlight px-3 py-2 text-[14px] text-highlight-foreground" : "border-l-[3px] border-primary pl-3 text-[14px] text-primary"}>
      {state.message}
    </p>
  );
}
