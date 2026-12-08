// Web addresses for member organizations.
//
// Every approved organization gets a free subdomain on the platform's root
// domain (e.g. tumaini.givehall.example). An organization that already owns a
// domain can connect it; once it is verified (status "active") it becomes the
// main address and the subdomain keeps working too.
//
// ROOT DOMAIN: "givehall.example" is a placeholder. Set NEXT_PUBLIC_ROOT_DOMAIN to
// the real domain once it is bought. For local development use
// NEXT_PUBLIC_ROOT_DOMAIN=localhost:3000 and open http://tumaini.localhost:3000.

import { organizations, type Organization } from "@/data/organizations";

export const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "givehall.example").toLowerCase();
const rootHostname = rootDomain.split(":")[0];
const protocol = rootHostname === "localhost" ? "http" : "https";

/** Subdomains that can never be given to an organization. */
export const reservedSubdomains = new Set([
  "www", "app", "admin", "api", "dashboard", "mail", "email", "help", "support", "status",
  "blog", "docs", "static", "assets", "cdn", "login", "signup", "apply", "haven", "givehall",
]);

/** Rules for a free address: 3 to 40 characters, letters, digits and single hyphens. */
export function isValidSubdomain(value: string) {
  return /^(?!-)(?!.*--)[a-z0-9-]{3,40}(?<!-)$/.test(value) && !reservedSubdomains.has(value);
}

export function subdomainHost(org: Organization) {
  return `${org.subdomain}.${rootDomain}`;
}

/** Default hosting addresses (like havenike.netlify.app) can't give each organization a subdomain. */
export const subdomainsWork = !/\.(netlify|vercel)\.app$/.test(rootHostname) && rootHostname !== "givehall.example";

/** The address to show and link to: their own domain once active, otherwise the free one. */
export function siteHost(org: Organization) {
  if (org.customDomain?.status === "active") return org.customDomain.host;
  return subdomainsWork ? subdomainHost(org) : `${rootDomain}/sites/${org.slug}`;
}

export function siteUrl(org: Organization) {
  if (org.customDomain?.status === "active") return `${protocol}://${org.customDomain.host}`;
  return subdomainsWork ? `${protocol}://${subdomainHost(org)}` : platformUrl(`/sites/${org.slug}`);
}

export function platformUrl(path = "/") {
  return `${protocol}://${rootDomain}${path}`;
}

/**
 * Which organization's website should answer for this hostname, if any.
 * Returns null for the platform itself (root domain, www, or an unknown host).
 */
export function orgForHostname(hostname: string): Organization | null | "unknown" {
  const host = hostname.toLowerCase().split(":")[0];
  if (host === rootHostname || host === `www.${rootHostname}`) return null;

  if (host.endsWith(`.${rootHostname}`)) {
    const sub = host.slice(0, -(rootHostname.length + 1));
    return organizations.find((o) => o.subdomain === sub) ?? "unknown";
  }

  const custom = organizations.find((o) => o.customDomain?.status === "active" && o.customDomain.host === host);
  return custom ?? null;
}
