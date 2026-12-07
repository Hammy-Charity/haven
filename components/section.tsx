import { cn } from "@/lib/utils";

export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)} {...props} />;
}

/** Page opening: a section label on a red rule, then a big headline. */
export function PageIntro({ kicker, title, children, aside }: { kicker: string; title: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <Container className="pt-10 pb-10 sm:pt-14 sm:pb-14">
      <Kicker>{kicker}</Kicker>
      <div className="mt-5 grid gap-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-end">
        <h1 className="text-[42px] leading-[1.02] font-semibold tracking-[-0.025em] sm:text-[64px]">{title}</h1>
        {children && <div className="text-[18px] leading-relaxed text-muted-foreground">{children}</div>}
      </div>
      {aside}
    </Container>
  );
}

export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-[14px] font-bold text-primary", className)}>
      <span className="h-[3px] w-8 bg-primary" aria-hidden="true" />
      {children}
    </p>
  );
}

/** A section header: heavy rule, label left, title right on wide screens. */
export function SectionHead({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="rule-heavy grid gap-3 pt-4 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8">
      <p className="text-[14px] font-bold">{label}</p>
      <div>
        <h2 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] sm:text-[44px]">{title}</h2>
        {children && <div className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}

export function SampleNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("inline-block bg-highlight px-2 py-1 text-[13px] text-highlight-foreground", className)}>{children}</p>
  );
}
