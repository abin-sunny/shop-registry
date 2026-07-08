"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function SiteNavLinks({ isAuthed }: { isAuthed: boolean }) {
  const pathname = usePathname();

  const links = [
    { href: "/shops", label: "Find shops" },
    ...(isAuthed ? [{ href: "/protected/shops/new", label: "Register a shop" }] : []),
  ];

  return (
    <>
      {links.map((link) => {
        const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "text-sm font-semibold text-foreground hover:text-foreground/70",
              isActive && "underline decoration-2 underline-offset-8"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}
