import { useId } from "react";
import { cn } from "@/lib/utils";

/** Small inline mark used in lists and cards. */
export function VerifiedBadge({ className, label = "Verified" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[4px] border border-primary/70 px-2 py-0.5 text-[11.5px] font-semibold tracking-[0.12em] text-primary uppercase whitespace-nowrap",
        className,
      )}
      title="Reviewed and approved by Givehall"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
        <path d="m3 8.5 3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
      </svg>
      {label}
    </span>
  );
}

/**
 * The rubber stamp: Givehall's signature mark. Each member is approved by a person,
 * so the badge looks like something a person pressed onto paper.
 */
export function VerifiedStamp({ className, date, animate = false }: { className?: string; date?: string; animate?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={date ? `Verified by Givehall, ${date}` : "Verified by Givehall"}
      className={cn("text-primary", animate ? "animate-stamp" : "-rotate-9", className)}
    >
      <defs>
        <path id={`c-${id}`} d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0" />
        <filter id={`r-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.45" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#r-${id})`} fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="94" strokeWidth="5" />
        <circle cx="100" cy="100" r="56" strokeWidth="2.5" />
        <text fill="currentColor" stroke="none" fontFamily="var(--font-body), sans-serif" fontWeight="800" fontSize="13" letterSpacing="1">
          <textPath href={`#c-${id}`} textLength="446" lengthAdjust="spacing">VERIFIED BY GIVEHALL · VERIFIED BY GIVEHALL ·</textPath>
        </text>
        <path d="m74 98 18 18 36-38" strokeWidth="11" strokeLinecap="square" />
        {date && (
          <text x="100" y="142" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="var(--font-body), sans-serif" fontWeight="700" fontSize="12">
            {date}
          </text>
        )}
      </g>
    </svg>
  );
}
