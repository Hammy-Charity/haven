import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-night text-[#F4EFEA]">
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-10 sm:px-6">
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo className="text-[40px] [&_span]:text-[#FF8FA3]" />
            <p className="mt-4 font-display text-[20px] leading-snug text-[#E9E2DB] italic">{site.tagline}.</p>
            <p className="mt-3 text-[15px] leading-relaxed text-[#B5ACA4]">{site.promise}, approved by people and free for good.</p>
          </div>
          <div>
            <h2 className="eyebrow font-sans text-[#B5ACA4]">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {[...site.nav, { href: "/apply", label: "Apply to join" }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#FF8FA3]">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow font-sans text-[#B5ACA4]">Write to us</h2>
            <p className="mt-4 text-[15px] break-words">{site.email}</p>
            <p className="mt-2 text-sm text-[#B5ACA4]">A person reads every message.</p>
            <Link href="/sign-in" className="mt-6 inline-block text-[14px] font-semibold hover:text-[#FF8FA3]">Member sign in →</Link>
          </div>
        </div>
        <p className="pt-6 text-[13px] text-[#B5ACA4]">© 2026 {site.name}. Free for every member organization, always.</p>
      </div>
    </footer>
  );
}
