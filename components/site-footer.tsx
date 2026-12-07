import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/15 bg-[#141414] text-[#F2F0EB]">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-10 sm:px-6">
        <div className="grid gap-10 border-b border-white/15 pb-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo className="text-[44px] [&_span]:text-[#FF4D6A]" />
            <p className="mt-4 text-[15px] leading-relaxed text-[#B0ADA6]">
              Free, verified websites for small nonprofits, community groups and the people who keep them going.
            </p>
          </div>
          <div>
            <h2 className="font-sans text-[13px] font-bold tracking-wide text-[#B0ADA6]">Pages</h2>
            <ul className="mt-3 space-y-2 text-[15px]">
              {[...site.nav, { href: "/apply", label: "Apply to join" }].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#FF4D6A]">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-sans text-[13px] font-bold tracking-wide text-[#B0ADA6]">Write to us</h2>
            <p className="mt-3 text-[15px] break-words">{site.email}</p>
            <p className="mt-2 text-sm text-[#B0ADA6]">A person reads every message.</p>
          </div>
        </div>
        <p className="pt-6 text-[13px] text-[#B0ADA6]">© 2026 {site.name}. Free for every member organization, always.</p>
      </div>
    </footer>
  );
}
