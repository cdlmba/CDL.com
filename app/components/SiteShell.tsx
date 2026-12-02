import type { ReactNode } from "react";
import Link from "next/link";
import { SiteNav } from "@/app/components/SiteNav";
import { ThemeToggle } from "@/app/components/ThemeToggle";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <header className="site-bar">
        <Link className="site-name" href="/">
          Christopher D. Lynn
        </Link>
        <SiteNav />
        <ThemeToggle />
      </header>
      <main className="site-main">{children}</main>
    </div>
  );
}
