// The people behind Givehall: the core team, current volunteers and past volunteers.
// Everything here is a PLACEHOLDER (`sample: true`) until real names, roles and
// short bios are added. Photos go under /public/team/ later.

export type Person = {
  name: string;
  role: string;
  location?: string;
  bio?: string;
  since: number; // year they joined
  until?: number; // year they finished (past volunteers)
  sample: boolean;
};

export const team: Person[] = [
  {
    name: "Founder name",
    role: "Founder and director",
    location: "United States",
    bio: "Started Givehall to give small nonprofits the online presence their work deserves. Reviews every application and builds the platform.",
    since: 2026,
    sample: true,
  },
  {
    name: "Team member name",
    role: "Partnerships, East Africa",
    location: "Uganda",
    bio: "Works with our pilot partner on the ground and helps verify new member organizations in the region.",
    since: 2026,
    sample: true,
  },
  {
    name: "Team member name",
    role: "Design and content",
    location: "Remote",
    bio: "Shapes how member websites look and helps organizations tell their stories in their own words.",
    since: 2026,
    sample: true,
  },
];

export const volunteers: Person[] = [
  { name: "Volunteer name", role: "Photographer", location: "Kampala, Uganda", since: 2026, sample: true },
  { name: "Volunteer name", role: "Translator (Luganda)", location: "Uganda", since: 2026, sample: true },
  { name: "Volunteer name", role: "Web developer", location: "Remote", since: 2026, sample: true },
  { name: "Volunteer name", role: "Local verifier", location: "Kisumu, Kenya", since: 2026, sample: true },
];

export const pastVolunteers: Person[] = [
  { name: "Volunteer name", role: "Helped test the first website template on a basic phone", since: 2026, until: 2026, sample: true },
  { name: "Volunteer name", role: "Wrote the first version of the application questions", since: 2026, until: 2026, sample: true },
];

/** Roles we are looking for right now. */
export const openRoles = [
  { title: "Photographers", body: "Capture real moments of members' work, with their permission, for their websites and updates." },
  { title: "Translators", body: "Help organizations publish in the languages their communities speak, such as Luganda, Swahili and Twi." },
  { title: "Local verifiers", body: "Visit or call applicants near you so we can confirm they are who they say they are." },
  { title: "Web and design volunteers", body: "Help build templates and features with Next.js, or improve how member pages look." },
];
