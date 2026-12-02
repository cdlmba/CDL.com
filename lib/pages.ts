import type { Metadata } from "next";

export type PathKind = "systems" | "dads";

export type PageSection = {
  heading: string;
  body: string;
};

export type PageContent = {
  title: string;
  description: string;
  lead: string;
  path?: PathKind;
  sections: PageSection[];
};

export const pages = {
  systems: {
    title: "Systems",
    description:
      "Notes on the operating layer — how work is designed, run, and kept honest.",
    lead: "Placeholder. This path is for the systems that hold work together: design, cadence, and the tools that keep a practice honest.",
    path: "systems",
    sections: [
      {
        heading: "What this path holds",
        body: "Placeholder copy. Essays, notes, and working models for building systems that last. Replace this section when the first Systems piece is ready.",
      },
    ],
  },
  dads: {
    title: "Dads",
    description:
      "Notes on fatherhood, household, and showing up at home.",
    lead: "Placeholder. This path is for the work that happens at home — presence, household, and the long game of raising kids.",
    path: "dads",
    sections: [
      {
        heading: "What this path holds",
        body: "Placeholder copy. Notes for dads who want a household that runs and a presence that holds. Replace this section when the first Dads piece is ready.",
      },
    ],
  },
  about: {
    title: "About",
    description:
      "Christopher D. Lynn — a personal site with two paths: systems and dads.",
    lead: "Placeholder. A short page for who this is, and why the site has two paths.",
    sections: [
      {
        heading: "Two paths",
        body: "Placeholder copy. Systems is the operating layer. Dads is the household. They share the same person. Replace this section when the about copy is ready.",
      },
    ],
  },
} as const satisfies Record<string, PageContent>;

export function pageMetadata(page: PageContent): Metadata {
  return {
    title: page.title,
    description: page.description,
  };
}
