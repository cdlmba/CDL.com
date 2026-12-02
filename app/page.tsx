import Image from "next/image";
import Link from "next/link";
import portrait from "@/app/images/christopher-lynn-portrait.jpg";
import { homeContent } from "@/lib/home-content";

export default function Home() {
  return (
    <>
      <section className="section portrait-block" aria-label="Portrait">
        <figure className="portrait">
          <Image
            src={portrait}
            alt={homeContent.portrait.alt}
            className="portrait-image"
            sizes="(max-width: 767px) min(20rem, calc(100vw - 2rem)), 20rem"
            placeholder="blur"
            preload
          />
        </figure>
      </section>

      <section
        className="section hero text-block"
        aria-labelledby="hero-heading"
      >
        <h1 id="hero-heading">{homeContent.hero.title}</h1>
        <p className="lead" data-placeholder="true">
          {homeContent.hero.lead}
        </p>
      </section>

      <section className="section paths" aria-label="Paths">
        <div className="path-grid">
          {homeContent.paths.map((path) => (
            <Link
              key={path.id}
              href={path.href}
              className={`path-card path-${path.id}`}
            >
              <h2>{path.title}</h2>
              <p data-placeholder="true">{path.body}</p>
              <span className="path-cta">{path.cta}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
