import { cn } from "@/lib/utils";

export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)} {...props} />;
}

/** Page opening: a section label on a red rule, then a big headline. */
export function PageIntro({ kicker, title, children, aside }: { kicker: string; title: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="border-b border-border bg-secondary">
      <Container className="py-16 text-center sm:py-24">
        <Kicker className="justify-center">{kicker}</Kicker>
        <h1 className="mx-auto mt-5 max-w-4xl text-[44px] leading-[1.04] font-normal tracking-[-0.02em] sm:text-[68px]">{title}</h1>
        {children && <div className="mx-auto mt-6 max-w-2xl text-[18px] leading-relaxed text-muted-foreground">{children}</div>}
        {aside}
      </Container>
    </section>
  );
}

export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3 text-primary", className)}>{children}</p>
  );
}

/** A section header: heavy rule, label left, title right on wide screens. */
export function SectionHead({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="rule-heavy grid gap-3 pt-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8">
      <p className="eyebrow pt-2 text-primary">{label}</p>
      <div>
        <h2 className="text-[32px] leading-[1.1] font-normal tracking-[-0.015em] sm:text-[44px]">{title}</h2>
        {children && <div className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}

export function SampleNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("inline-block rounded-[4px] bg-highlight px-2.5 py-1 text-[13px] text-highlight-foreground", className)}>{children}</p>
  );
}
