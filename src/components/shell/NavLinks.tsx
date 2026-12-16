"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Bookmark, Compass, Home, LibraryBig, MessageCircle, Sparkles, User, Wallet } from "lucide-react";

const ICONS = { home: Home, explore: Compass, messages: MessageCircle, notifications: Bell, saved: Bookmark, library: LibraryBig, studio: Sparkles, earnings: Wallet, account: User };
export type NavIcon = keyof typeof ICONS;
export type NavItem = { href: string; label: string; icon: NavIcon; count?: number };

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/studio") return pathname === "/studio" || (pathname.startsWith("/studio/") && !pathname.startsWith("/studio/earnings"));
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ items, variant }: { items: NavItem[]; variant: "rail" | "tabbar" }) {
  const pathname = usePathname();
  return (
    <>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = isActive(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            <Icon size={variant === "rail" ? 20 : 22} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
            <span>{item.label}</span>
            {item.count ? (
              variant === "rail" ? (
                <span className="count" aria-label={`${item.count} unread`}>{item.count}</span>
              ) : (
                <span className="dot" aria-label={`${item.count} unread`} />
              )
            ) : null}
          </Link>
        );
      })}
    </>
  );
}
