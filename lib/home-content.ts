/**
 * Home page copy and path metadata.
 *
 * Marked as placeholder so CHR-79 can replace strings without touching layout.
 * Portrait file: app/images/christopher-lynn-portrait.jpg
 * (Christopher Lynn Headshot v2 from thesystemsdad.com — the provided brand portrait.)
 */

export const homeContent = {
  portrait: {
    alt: "Portrait of Christopher D. Lynn, wearing glasses and a dark jacket",
  },
  hero: {
    title: "Christopher D. Lynn",
    lead: "Placeholder introduction. Two paths share one desk: systems that keep work moving, and the habits that let evenings belong to family.",
  },
  paths: [
    {
      id: "systems" as const,
      href: "/systems",
      title: "Systems",
      body: "Placeholder for the Systems path. Delivery, process, and the written rules that keep work from following you home.",
      cta: "Continue to Systems",
    },
    {
      id: "dads" as const,
      href: "/dads",
      title: "Dads",
      body: "Placeholder for the Dads path. Presence at home, family systems, and leaving the laptop closed when it is time.",
      cta: "Continue to Dads",
    },
  ],
} as const;
