"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/app/components/ThemeToggle";

const NAV_ITEMS = [
  { href: "/systems", label: "Systems" },
  { href: "/dads", label: "Dads" },
] as const;

function isActive(pathname: string | null, href: string) {
  return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
}

function HeaderChrome({ pathname }: { pathname: string | null }) {
  return (
    <header className="site-header">
      <Link className="site-name" href="/">
        Christopher D. Lynn
      </Link>
      <nav className="site-nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "site-nav-link is-active" : "site-nav-link"}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <ThemeToggle />
    </header>
  );
}

export function SiteHeader() {
  return <HeaderChrome pathname={usePathname()} />;
}

export function SiteHeaderFallback() {
  return <HeaderChrome pathname={null} />;
}
