import type { ReactNode } from "react";
import { Suspense } from "react";
import {
  SiteHeader,
  SiteHeaderFallback,
} from "@/app/components/SiteHeader";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Suspense fallback={<SiteHeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main id="main" className="site-main">
        {children}
      </main>
      <footer className="site-footer">
        <p>© 2026 Christopher D. Lynn</p>
      </footer>
    </div>
  );
}
