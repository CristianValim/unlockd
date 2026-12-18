"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { loadConversations } from "@/app/_actions/inbox";
import type { ConversationSummary } from "@/lib/data/types";
import { ChatRowContent } from "@/components/shell/InboxPopover";
import { useUnread } from "@/components/shell/Unread";
import { onSent } from "@/components/chat/events";

const hrefFor = (id: string) => (id.startsWith("sample:") ? `/messages/preview/${id.slice(7)}` : `/messages/${id}`);

/**
 * Two columns on wide screens: every chat on the left, the open one on the right.
 * On phones the list is the messages page and a chat takes the whole screen.
 */
export function MessagesSplit({ initial, children }: { initial: ConversationSummary[]; children: React.ReactNode }) {
  const [chats, setChats] = useState(initial);
  const pathname = usePathname();
  const { messages: unread } = useUnread();
  const isIndex = pathname === "/messages";

  // The layout stays mounted between chats, so refresh the list on navigation and on new messages.
  useEffect(() => {
    loadConversations().then(setChats, () => {});
  }, [pathname, unread]);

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

  return (
    <div className="msgs" data-index={isIndex}>
      <aside className="msgs-list" aria-label="Chats">
        <h1>Messages</h1>
        {chats.length === 0 ? (
          <div className="inbox-empty">
            <MessageCircle size={24} />
            <b>No chats yet</b>
            <span>Start one from anyone&apos;s profile.</span>
          </div>
        ) : (
          <ul className="inbox-list">
            {chats.map((c) => {
              const href = hrefFor(c.id);
              const active = pathname === href;
              return (
                <li key={c.id}>
                  <Link href={href} className="chat-row" data-unread={c.unread > 0 && !active} aria-current={active ? "page" : undefined}>
                    <ChatRowContent chat={active ? { ...c, unread: 0 } : c} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
      <div className="msgs-main">{children}</div>
    </div>
  );
}
