"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUnread } from "./Unread";
import { InboxPopover } from "./InboxPopover";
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
  const unread = useUnread();
  return (
    <>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active = isActive(pathname, item.href);
        // On the desktop menu, notifications and messages open a popover instead of a page.
        if (variant === "rail" && (item.icon === "notifications" || item.icon === "messages")) {
          return <InboxPopover key={item.href} kind={item.icon} variant="rail" active={active} />;
        }
        const count = item.icon === "notifications" ? unread.notifications : item.icon === "messages" ? unread.messages : item.count;
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            <Icon size={variant === "rail" ? 20 : 22} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
            <span>{item.label}</span>
            {count ? (
              variant === "rail" ? (
                <span className="count" aria-label={`${count} unread`}>{count > 99 ? "99+" : count}</span>
              ) : (
                <span className="dot" aria-label={`${count} unread`} />
              )
            ) : null}
          </Link>
        );
      })}
    </>
  );
}
