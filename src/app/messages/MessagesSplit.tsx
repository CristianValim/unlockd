"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Search, SearchX } from "lucide-react";
import { loadConversations } from "@/app/_actions/inbox";
import type { ConversationSummary } from "@/lib/data/types";
import { ChatRowContent } from "@/components/shell/InboxPopover";
import { useUnread } from "@/components/shell/Unread";
import { onSent } from "@/components/chat/events";

const hrefFor = (id: string) => (id.startsWith("sample:") ? `/messages/preview/${id.slice(7)}` : `/messages/${id}`);

type Filter = "all" | "unread" | "buyers";

/**
 * Two columns on wide screens: every chat on the left, the open one on the right.
 * On phones the list is the messages page and a chat takes the whole screen.
 * Search narrows the list by name or @handle; creators can also show only buyers.
 */
export function MessagesSplit({
  initial,
  isCreator,
  children,
}: {
  initial: ConversationSummary[];
  isCreator: boolean;
  children: React.ReactNode;
}) {
  const [chats, setChats] = useState(initial);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  // The row you clicked lights up at once, before the chat has loaded.
  const [opening, setOpening] = useState<string | null>(null);
  const pathname = usePathname();
  const { messages: unread } = useUnread();
  const isIndex = pathname === "/messages";

  // The layout stays mounted between chats, so refresh the list on navigation and on new messages.
  useEffect(() => {
    loadConversations().then(setChats, () => {});
  }, [pathname, unread]);

  useEffect(() => setOpening(null), [pathname]);

  // Your own reply shows in the list straight away and lifts that chat to the top.
  useEffect(
    () =>
      onSent(({ conversationId, body, createdAt }) =>
        setChats((prev) => {
          const i = prev.findIndex((c) => c.id === conversationId);
          if (i === -1) return prev;
          const updated = { ...prev[i], lastMessage: { body, mine: true, createdAt }, updatedAt: createdAt };
          return [updated, ...prev.slice(0, i), ...prev.slice(i + 1)];
        }),
      ),
    [],
  );

  const isOpen = (href: string) => pathname === href || opening === href;
  // A chat opened but never written in stays out of the list, unless it's the one on screen.
  const listed = chats.filter((c) => c.lastMessage || isOpen(hrefFor(c.id)));
  const unreadCount = listed.filter((c) => c.unread > 0 && !isOpen(hrefFor(c.id))).length;
  const q = query.trim().toLowerCase().replace(/^@+/, "");
  const shown = listed.filter((c) => {
    if (filter === "unread" && !(c.unread > 0 && !isOpen(hrefFor(c.id)))) return false;
    if (filter === "buyers" && !c.buyer) return false;
    return !q || c.other.handle.toLowerCase().includes(q) || c.other.name.toLowerCase().includes(q);
  });
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "unread", label: unreadCount ? `Unread ${unreadCount}` : "Unread" },
    ...(isCreator ? [{ id: "buyers" as const, label: "Buyers" }] : []),
  ];

  return (
    <div className="msgs" data-index={isIndex}>
      <aside className="msgs-list" aria-label="Chats">
        <h1>Messages</h1>
        {listed.length === 0 ? (
          <div className="inbox-empty">
            <MessageCircle size={24} />
            <b>No chats yet</b>
            <span>Start one from anyone&apos;s profile.</span>
            <Link href="/explore" className="button small secondary">Find people</Link>
          </div>
        ) : (
          <>
            <div className="msgs-tools">
              <div className="search">
                <Search size={16} />
                <label htmlFor="chat-q" className="sr-only">Search chats</label>
                <input
                  id="chat-q"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name or @handle"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </div>
              <div className="msgs-filters" role="group" aria-label="Show">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className="chip"
                    aria-pressed={filter === f.id}
                    title={f.id === "buyers" ? "People who have bought from you" : undefined}
                    onClick={() => setFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            {shown.length === 0 ? (
              <div className="inbox-empty">
                <SearchX size={24} />
                <b>{q ? `No chats match “${query.trim()}”` : filter === "unread" ? "You're all caught up" : "No buyers in your chats yet"}</b>
                <button
                  type="button"
                  className="secondary small"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                >
                  Show all chats
                </button>
              </div>
            ) : (
              <ul className="inbox-list">
                {shown.map((c) => {
                  const href = hrefFor(c.id);
                  const active = isOpen(href);
                  return (
                    <li key={c.id}>
                      <Link
                        href={href}
                        className="chat-row"
                        data-unread={c.unread > 0 && !active}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpening(href)}
                      >
                        <ChatRowContent chat={active ? { ...c, unread: 0 } : c} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </aside>
      <div className="msgs-main">{children}</div>
    </div>
  );
}
