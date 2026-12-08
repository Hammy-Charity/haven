import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

/** Wordmark: the name in the display serif, with a red full stop. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[28px] leading-none font-medium tracking-[-0.02em]", className)}>
      {site.name}
      <span className="text-primary">.</span>
    </span>
  );
}
