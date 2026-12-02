"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNav } from "@/lib/nav";

function isActive(pathname: string | null, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
}

function NavChrome({ pathname }: { pathname: string | null }) {
  return (
    <nav className="site-nav" aria-label="Primary">
      <ul>
        {primaryNav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={active ? "site-nav-link is-active" : "site-nav-link"}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SiteNav() {
  return <NavChrome pathname={usePathname()} />;
}

export function SiteNavFallback() {
  return <NavChrome pathname={null} />;
}
