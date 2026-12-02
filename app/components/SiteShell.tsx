import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { SiteNav, SiteNavFallback } from "@/app/components/SiteNav";
import { ThemeToggle } from "@/app/components/ThemeToggle";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link className="site-name" href="/">
          Christopher D. Lynn
        </Link>
        <Suspense fallback={<SiteNavFallback />}>
          <SiteNav />
        </Suspense>
        <ThemeToggle />
      </header>
      <main id="main" className="site-main">
        {children}
      </main>
      <footer className="site-footer">
        <p>© 2026 Christopher D. Lynn</p>
      </footer>
    </div>
  );
}
