import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

/** Wordmark: the name in the display serif, with a red full stop. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[27px] leading-none font-bold tracking-[-0.025em]", className)}>
      {site.name}
      <span className="text-primary">.</span>
    </span>
  );
}
