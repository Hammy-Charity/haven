// Website templates an organization can choose during onboarding.
// Only "newsprint" is built today (app/sites/[slug]); the others are planned.
export const templates = [
  { id: "newsprint", name: "Newsprint", description: "Big headline, field news and a giving box. Our first template.", available: true },
  { id: "field-notes", name: "Field notes", description: "Photo-first, for organizations with lots of pictures to share.", available: false },
  { id: "noticeboard", name: "Noticeboard", description: "Simple and very light, for the slowest connections.", available: false },
] as const;

export type TemplateId = (typeof templates)[number]["id"];
