import Link from "next/link";
import { Container } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";

/** Closing invitation: one calm, centred ask. */
export function CtaBand() {
  return (
    <section className="bg-night text-[#FFF7F5]">
      <Container className="py-20 text-center sm:py-28">
        <p className="eyebrow text-[#F7A8B6]">For charities, foundations and community groups</p>
        <h2 className="mx-auto mt-5 max-w-3xl text-[40px] leading-[1.08] font-normal tracking-[-0.02em] sm:text-[58px]">
          Doing good work without a home online? Come in.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-[#E2CBCF]">
          Charity, scholarship foundation, children&apos;s home, school or community group: if you do real work and need a
          trusted website, apply. It is free, and a person reads every application.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link href="/apply" className={buttonVariants({ size: "lg" })}>Apply to join</Link>
          <Link href="/about" className={buttonVariants({ size: "lg", variant: "outline", className: "border-white/60 text-white hover:bg-white hover:text-primary" })}>How it works</Link>
        </div>
      </Container>
    </section>
  );
}
