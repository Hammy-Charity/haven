import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { orgForHostname, rootDomain } from "@/lib/domains";

const DEMO_COOKIE = "haven_demo_session";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/**
 * 1. Multi-tenant routing.
 *    - haven.example (and www.)      → Haven's own pages
 *    - <subdomain>.haven.example     → that organization's website (/sites/<slug>)
 *    - an organization's own domain  → that organization's website, once active
 * 2. Keeps the Supabase sign-in session fresh, and sends signed-out visitors of
 *    /dashboard and /admin to the sign-in page. (Each page checks again on the server.)
 */
/** Which /sites/<key> page answers for this host: a subdomain, an organization's own domain, or none (Haven itself). */
function siteKeyForHost(hostHeader: string): string | null {
  if (!supabaseUrl || !supabaseKey) {
    // Demo mode: the sample organizations in data/organizations.ts.
    const org = orgForHostname(hostHeader);
    return org === null ? null : org === "unknown" ? "not-found" : org.slug;
  }
  const host = hostHeader.toLowerCase().split(":")[0];
  const root = rootDomain.split(":")[0];
  if (host === root || host === `www.${root}`) return null;
  if (host.endsWith(`.${root}`)) return host.slice(0, -(root.length + 1));
  // Hosting addresses (previews, the default address) and local testing stay on Haven's own pages.
  if (/(^|\.)(localhost|netlify\.app|vercel\.app)$/.test(host) || /^[\d.]+$/.test(host)) return null;
  return host; // an organization's own domain; the page checks that it is active
}

export async function proxy(request: NextRequest) {
  const key = siteKeyForHost(request.headers.get("host") ?? "");
  if (key !== null) {
    const url = request.nextUrl.clone();
    // Each organization's site is one page for now; deeper paths go to the same page.
    url.pathname = `/sites/${key}`;
    return NextResponse.rewrite(url);
  }

  let response = NextResponse.next({ request });
  let signedIn = false;

  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims?.sub);
  } else {
    signedIn = Boolean(request.cookies.get(DEMO_COOKIE)?.value);
  }

  const path = request.nextUrl.pathname;
  if (!signedIn && (path.startsWith("/dashboard") || path.startsWith("/admin"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  // Skip Next.js internals and static files.
  matcher: ["/((?!_next/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$).*)"],
};
