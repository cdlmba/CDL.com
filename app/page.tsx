export default function Home() {
  return (
    <>
      <section className="section text-block">
        <h1>Christopher D. Lynn</h1>
        <p className="lead">
          Scaffolding for the personal site. Headings use Libre Baskerville.
          Body and UI use Geist. Primary text stays inside 680–720px.
        </p>
      </section>

      <section className="section text-block">
        <h2>Color tokens</h2>
        <p>
          Light and dark themes live on <code>data-theme</code>. Pine is{" "}
          <code>--accent-primary</code>. Brass is <code>--accent-secondary</code>
          . Focus rings use <code>--border-focus</code>.
        </p>
        <ul className="swatches">
          <Swatch token="--background" />
          <Swatch token="--surface" />
          <Swatch token="--text-primary" />
          <Swatch token="--accent-primary" label="pine" />
          <Swatch token="--accent-secondary" label="brass" />
          <Swatch token="--border-focus" />
        </ul>
      </section>

      <section className="section text-block">
        <h2>Path distinction</h2>
        <p>
          Path sections share type and spacing. The 4px left border is the only
          difference.
        </p>
        <div className="path-card path-systems">
          <h3>Systems</h3>
          <p>Border uses pine, --accent-primary.</p>
        </div>
        <div className="path-card path-dads">
          <h3>Dads</h3>
          <p>Border uses brass, --accent-secondary.</p>
        </div>
      </section>
    </>
  );
}

function Swatch({ token, label }: { token: string; label?: string }) {
  return (
    <li>
      <figure className="swatch">
        <div className="swatch-chip" style={{ background: `var(${token})` }} />
        <figcaption>
          {label ? `${label} · ` : null}
          {token}
        </figcaption>
      </figure>
    </li>
  );
}
