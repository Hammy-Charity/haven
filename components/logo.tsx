import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

/** Wordmark: the name set in the display serif, with a red full stop. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[30px] leading-none font-semibold tracking-[-0.02em]", className)}>
      {site.name}
      <span className="text-primary">.</span>
    </span>
  );
}
