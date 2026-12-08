import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getSession } from "@/lib/auth";

/** Layout for Givehall's own pages (not the member organizations' websites). */
export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  // Signed-in people keep their session while browsing; the header takes them back to their area.
  const me = await getSession();
  const account = me ? (me.kind === "admin" ? { href: "/admin", label: "Back to admin →" } : { href: "/dashboard", label: "Your dashboard →" }) : undefined;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-highlight focus:px-4 focus:py-2 focus:text-highlight-foreground">
        Skip to content
      </a>
      <SiteHeader account={account} />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
