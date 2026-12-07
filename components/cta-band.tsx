import Link from "next/link";
import { Container } from "@/components/section";

export function CtaBand() {
  return (
    <section className="border-t-[6px] border-primary bg-[#141414] text-[#F2F0EB]">
      <Container className="grid gap-8 py-14 sm:py-20 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:items-end">
        <h2 className="text-[40px] leading-[1.02] font-semibold tracking-[-0.025em] sm:text-[60px]">
          Do you run a small nonprofit? We would like to meet you.
        </h2>
        <div>
          <p className="text-[17px] leading-relaxed text-[#C9C6BF]">
            Charity, foundation, children&apos;s home, school or community group: if you do real work and need a home online,
            apply. It is free, and a person reads every application.
          </p>
          <Link href="/apply" className="mt-6 inline-flex h-13 items-center bg-primary px-7 text-base font-semibold text-white hover:bg-red-deep">
            Apply to join →
          </Link>
        </div>
      </Container>
    </section>
  );
}
