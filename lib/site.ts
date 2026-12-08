// Central place for the platform's name and contact details.
// Change the name here and it updates everywhere.
export const site = {
  name: "Givehall",
  tagline: "A home for every good mission",
  promise: "Free, verified websites for charities, foundations and community groups",
  description:
    "Givehall is a home for every good mission: free, verified websites for small charities, foundations, scholarship funds and community groups, with live impact updates and mobile money donations.",
  /**
   * The homepage video. Paste a YouTube or Vimeo link, or the address of an .mp4 file.
   * Leave it empty to show the "video coming soon" poster.
   */
  videoUrl: "" as string,
  email: "hello@givehall.org", // works once givehall.org is bought and email is set up
  nav: [
    { href: "/about", label: "About us" },
    { href: "/mission", label: "Mission & vision" },
    { href: "/organizations", label: "Organizations" },
    { href: "/team", label: "Team" },
    { href: "/blog", label: "Blog" },
  ],
} as const;
