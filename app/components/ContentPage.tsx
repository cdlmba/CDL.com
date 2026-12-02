import type { PageContent } from "@/lib/pages";

export function ContentPage({ page }: { page: PageContent }) {
  const intro = (
    <>
      <h1>{page.title}</h1>
      <p className="lead">{page.lead}</p>
    </>
  );

  return (
    <>
      <section className="section text-block">
        {page.path ? (
          <div className={`path-card path-${page.path}`}>{intro}</div>
        ) : (
          intro
        )}
      </section>
      {page.sections.map((section) => (
        <section key={section.heading} className="section text-block">
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </>
  );
}
