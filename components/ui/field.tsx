import * as React from "react";
import { cn } from "@/lib/utils";

// Form primitives in the shadcn/ui style. 16px text so phones don't zoom in.
const control =
  "w-full rounded-[var(--radius)] border-[1.5px] border-input bg-card px-3.5 text-base text-foreground placeholder:text-muted-foreground/80 transition-[box-shadow,border-color] focus-visible:border-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-highlight aria-invalid:border-destructive aria-invalid:ring-destructive/20";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, "h-12", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-32 py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(control, "h-12 pr-3", className)} {...props} />;
}

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("text-[15px] font-semibold", className)} {...props} />;
}
