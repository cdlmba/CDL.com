import type { ReactNode } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/app/components/ThemeToggle";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <div className="site-bar">
        <Link className="site-name" href="/">
          Christopher D. Lynn
        </Link>
        <ThemeToggle />
      </div>
      <main className="site-main">{children}</main>
    </div>
  );
}
