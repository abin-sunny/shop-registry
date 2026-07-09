"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function SiteNavLinks({ isAuthed }: { isAuthed: boolean }) {
  const pathname = usePathname();

  const links = [
    { href: "/shops", label: "Find shops" },
    ...(isAuthed ? [{ href: "/shops/new", label: "Register a shop" }] : []),
  ];

  // Only the most specific matching route is active, so e.g. visiting
  // /shops/new highlights "Register a shop" but not "Find shops".
  const activeHref = links
    .filter((link) => pathname === link.href || pathname.startsWith(`${link.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <>
      {links.map((link) => {
        const isActive = link.href === activeHref;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground",
              isActive && "bg-foreground/10 text-foreground"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}
