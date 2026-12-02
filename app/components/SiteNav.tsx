import Link from "next/link";
import { primaryNav } from "@/lib/nav";

export function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Primary">
      <ul>
        {primaryNav.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
