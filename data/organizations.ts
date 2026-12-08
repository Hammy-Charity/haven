// Approved member organizations.
// For now this is a plain local file. Later it moves to Supabase (an
// `organizations` table with an `impact_updates` table beside it).
//
// Every entry below is SAMPLE content (`sample: true`) until real details
// arrive. The Uganda pilot is a placeholder: swap in its real name, town,
// story and photos when you have them.

export type OrgType =
  | "Community group"
  | "Charity"
  | "Foundation"
  | "Children's home"
  | "School or library";

export type ImpactUpdate = {
  id?: string; // database id (Supabase)
  hidden?: boolean; // hidden from the public site by Givehall
  date: string; // YYYY-MM-DD
  title: string;
  body: string;
  /** Path under /public once real photos exist. */
  photo?: string;
};

export type CustomDomain = {
  host: string; // e.g. "www.example.org"
  /** pending: DNS not pointed yet; active: verified and serving their site */
  status: "pending" | "active";
};

export type Organization = {
  slug: string;
  /** Free web address: <subdomain>.<root domain>. Lowercase letters, digits and hyphens. */
  subdomain: string;
  /** Optional domain the organization already owns. */
  customDomain?: CustomDomain;
  contact?: { email?: string; phone?: string; whatsapp?: string; address?: string };
  name: string;
  shortName: string;
  country: string;
  countryCode: string; // ISO 3166-1 alpha-2
  city: string;
  type: OrgType;
  focus: string[];
  founded?: number;
  summary: string;
  story: string;
  verifiedOn: string; // YYYY-MM-DD, the day the application was approved
  isPilot?: boolean;
  sample: boolean;
  currency: "UGX" | "KES" | "GHS" | "USD";
  template: "newsprint" | "field-notes" | "noticeboard";
  mobileMoney: string[]; // providers the org can receive through, once donations launch
  /** Which print-style picture to show until real photos are uploaded. */
  scene: "home" | "reading" | "school" | "community";
  updates: ImpactUpdate[];
};

export const organizations: Organization[] = [
  {
    slug: "uganda-pilot",
    subdomain: "uganda-pilot",
    name: "Uganda Pilot Partner",
    shortName: "Pilot Partner",
    country: "Uganda",
    countryCode: "UG",
    currency: "UGX",
    template: "newsprint",
    city: "Town to be confirmed",
    type: "Community group",
    focus: ["Children", "Education", "Community health"],
    summary:
      "Our first member and pilot partner. Their real name, story and photos will appear here once they are ready to share them.",
    story:
      "This is where the pilot organization tells its story in its own words: who started it, the community it serves, and the work it does every week. Givehall's first website template is being built alongside this team, so every feature is tested by people doing real work on the ground before anyone else uses it.",
    verifiedOn: "2026-11-20",
    isPilot: true,
    sample: true,
    mobileMoney: ["MTN Mobile Money", "Airtel Money"],
    scene: "community",
    updates: [
      {
        date: "2026-11-28",
        title: "Our website is being built",
        body: "We have started work with Givehall on our first website. Photos from our programmes will be added here as we take them.",
      },
      {
        date: "2026-11-20",
        title: "Verified by Givehall",
        body: "Our application was reviewed and approved. We are Givehall's first member organization.",
      },
    ],
  },
  {
    slug: "tumaini-reading-corner",
    subdomain: "tumaini",
    name: "Tumaini Reading Corner",
    shortName: "Tumaini",
    country: "Kenya",
    countryCode: "KE",
    currency: "KES",
    template: "newsprint",
    city: "Kisumu",
    type: "School or library",
    focus: ["Literacy", "Children"],
    founded: 2019,
    summary:
      "A small after-school library where children in the neighbourhood read, do homework and borrow books to take home.",
    story:
      "Tumaini began with one shelf of donated books in a volunteer's front room. Today a group of local volunteers keeps a small reading room open every weekday afternoon, runs a Saturday story hour, and lends books to families who have none at home.",
    verifiedOn: "2026-11-24",
    sample: true,
    mobileMoney: ["M-Pesa", "Airtel Money"],
    scene: "reading",
    updates: [
      {
        date: "2026-11-30",
        title: "New shelf for younger readers",
        body: "Volunteers built a low shelf so the youngest children can choose their own picture books.",
      },
      {
        date: "2026-11-15",
        title: "Saturday story hour is back",
        body: "Story hour restarted after the rains, with parents joining in to read aloud in Dholuo and English.",
      },
    ],
  },
  {
    slug: "nkabom-girls-fund",
    subdomain: "nkabom",
    customDomain: { host: "nkabomfund.example", status: "pending" },
    name: "Nkabom Girls' Education Fund",
    shortName: "Nkabom",
    country: "Ghana",
    countryCode: "GH",
    currency: "GHS",
    template: "newsprint",
    city: "Kumasi",
    type: "Foundation",
    focus: ["Girls' education", "School fees"],
    founded: 2021,
    summary:
      "Helps girls from low-income families stay in secondary school by covering fees, uniforms and exam costs.",
    story:
      "Nkabom means 'unity'. A group of former classmates pooled their money to keep one girl in school, then two, then more. They meet each family personally and follow each student's progress until she finishes her exams.",
    verifiedOn: "2026-12-01",
    sample: true,
    mobileMoney: ["MTN Mobile Money", "Telecel Cash"],
    scene: "school",
    updates: [
      {
        date: "2026-12-02",
        title: "Term fees paid for the new year",
        body: "Fees for next term have been paid for every girl in the programme, thanks to monthly supporters.",
      },
    ],
  },
];

export function getOrganization(slug: string) {
  return organizations.find((o) => o.slug === slug);
}

export const countries = Array.from(new Set(organizations.map((o) => o.country))).sort();
