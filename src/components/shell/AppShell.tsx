import Link from "next/link";
import { Search } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { getCurrentUser } from "@/lib/auth";
import { getUnreadCounts } from "@/lib/data";
import { UnreadProvider } from "./Unread";
import { InboxPopover } from "./InboxPopover";
import { ChatDockProvider } from "@/components/chat/ChatDock";
import { Avatar } from "@/components/ui/Avatar";
import { NavLinks, type NavItem } from "./NavLinks";
import { Wordmark } from "./Wordmark";
import { PresenceProvider } from "@/components/presence/PresenceProvider";

async function safeUser() {
  try {
    return await getCurrentUser();
  } catch {
    return { user: null, profile: null };
  }
}

export async function AppShell({ children }: { children: React.ReactNode }) {
  const { profile } = await safeUser();
  const signedIn = !!profile;
  const isCreator = !!profile && profile.role !== "buyer";
  const unread = signedIn ? await getUnreadCounts() : { notifications: 0, messages: 0, sampleNotifications: 0 };

  const rail: NavItem[] = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/explore", label: "Explore", icon: "explore" },
    ...(signedIn
      ? ([
          { href: "/notifications", label: "Notifications", icon: "notifications" },
          { href: "/messages", label: "Messages", icon: "messages" },
          { href: "/saved", label: "Saved", icon: "saved" },
          { href: "/library", label: "Library", icon: "library" },
          // Anyone can sell: the studio is open to every account.
          { href: "/studio", label: "Studio", icon: "studio" },
        ] satisfies NavItem[])
      : []),
    ...(isCreator ? ([{ href: "/studio/earnings", label: "Earnings", icon: "earnings" }] satisfies NavItem[]) : []),
  ];

  const tabbar: NavItem[] = signedIn
    ? [
        { href: "/", label: "Home", icon: "home" },
        { href: "/explore", label: "Explore", icon: "explore" },
        { href: "/messages", label: "Messages", icon: "messages" },
        { href: "/library", label: "Library", icon: "library" },
        isCreator ? { href: "/studio", label: "Studio", icon: "studio" } : { href: "/account", label: "Account", icon: "account" },
      ]
    : [
        { href: "/", label: "Home", icon: "home" },
        { href: "/explore", label: "Explore", icon: "explore" },
        { href: "/login", label: "Sign in", icon: "account" },
      ];

  const me = profile
    ? { name: profile.display_name || "My account", hue: 270, online: false, handle: "" }
    : null;

  return (
    <PresenceProvider selfId={isCreator && profile ? profile.id : null}>
    <UnreadProvider
      userId={profile?.id ?? null}
      initial={{ notifications: unread.notifications, messages: unread.messages }}
      sampleNotifications={unread.sampleNotifications}
    >
    <ChatDockProvider enabled={signedIn}>
    <div className="shell">
      <aside className="rail">
        <Wordmark />
        <nav className="nav" aria-label="Main">
          <NavLinks items={rail} variant="rail" />
        </nav>
        <div className="rail-foot">
          {me ? (
            <>
              <Link href="/account" className="who">
                <Avatar person={me} size={2.25} />
                <span style={{ display: "grid", lineHeight: 1.25, minWidth: 0 }}>
                  <b style={{ fontWeight: 600, fontSize: "0.875rem" }}>{me.name}</b>
                  <span className="muted" style={{ fontSize: "0.75rem" }}>Account settings</span>
                </span>
              </Link>
              <form action={signOut}>
                <button type="submit" className="ghost small" style={{ width: "100%", justifyContent: "flex-start" }}>Sign out</button>
              </form>
            </>
          ) : (
            <div style={{ display: "grid", gap: "0.5rem", padding: "0 0.25rem" }}>
              <Link href="/signup" className="button">Create account</Link>
              <Link href="/login" className="button secondary">Sign in</Link>
            </div>
          )}
          <small>
            18+ only. <Link href="/report">Report content</Link> · <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link>
          </small>
        </div>
      </aside>

      <header className="mobile-top">
        <Wordmark />
        <div className="actions">
          <Link href="/explore" className="button icon-btn" aria-label="Search"><Search size={20} /></Link>
          {signedIn ? (
            <InboxPopover kind="notifications" variant="top" />
          ) : (
            <Link href="/signup" className="button small">Join</Link>
          )}
        </div>
      </header>

      <div className="content">{children}</div>

      <nav className="tabbar" aria-label="Main" style={{ gridTemplateColumns: `repeat(${tabbar.length}, 1fr)` }}>
        <NavLinks items={tabbar} variant="tabbar" />
      </nav>
    </div>
    </ChatDockProvider>
    </UnreadProvider>
    </PresenceProvider>
  );
}
