import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-night text-[#FFF7F5]">
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-10 sm:px-6">
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo className="text-[40px] [&_span]:text-[#F7A8B6]" />
            <p className="mt-4 font-display text-[24px] leading-snug text-[#F3E3E5]">{site.tagline}.</p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#CDB3B8]">{site.promise}, approved by people and free for good.</p>
          </div>
          <div>
            <h2 className="eyebrow font-sans text-[#CDB3B8]">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {[...site.nav, { href: "/apply", label: "Apply to join" }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#F7A8B6]">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow font-sans text-[#CDB3B8]">Write to us</h2>
            <p className="mt-4 text-[15px] break-words">{site.email}</p>
            <p className="mt-2 text-sm text-[#CDB3B8]">A person reads every message.</p>
            <Link href="/sign-in" className="mt-6 inline-block text-[14px] font-semibold hover:text-[#F7A8B6]">Member sign in →</Link>
          </div>
        </div>
        <p className="pt-6 text-[13px] text-[#CDB3B8]">© 2026 {site.name}. Free for every member organization, always.</p>
      </div>
    </footer>
  );
}
