import * as React from "react";
import { cn } from "@/lib/utils";

// shadcn/ui-style button without extra dependencies.
// Use `buttonVariants()` on a <Link> to style links as buttons.
type Variant = "default" | "outline" | "ghost" | "light" | "link";
type Size = "default" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] font-semibold uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const variants: Record<Variant, string> = {
  default: "bg-primary text-primary-foreground hover:bg-red-deep",
  outline: "border-[1.5px] border-ink/80 bg-transparent text-foreground hover:bg-ink hover:text-background",
  ghost: "text-foreground hover:bg-accent",
  light: "bg-white text-ink hover:bg-secondary",
  link: "h-auto! px-0! normal-case! tracking-normal! text-[15px]! text-foreground underline decoration-primary decoration-[1.5px] underline-offset-[6px] hover:text-primary",
};

const sizes: Record<Size, string> = {
  default: "h-11 px-6 text-[12.5px]",
  lg: "h-13 px-8 text-[13px]",
  sm: "h-9 px-4 text-[11.5px]",
};

export function buttonVariants({
  variant = "default",
  size = "default",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, sizes[size], variants[variant], className);
}

export function Button({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonVariants({ variant, size, className })} {...props} />;
}
