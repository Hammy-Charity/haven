import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "default" | "highlight" | "outline";

const variants: Record<Variant, string> = {
  default: "bg-secondary text-secondary-foreground",
  highlight: "bg-highlight text-highlight-foreground",
  outline: "border border-input text-muted-foreground",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & { variant?: Variant }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap", variants[variant], className)}
      {...props}
    />
  );
}
