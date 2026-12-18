"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useUnread } from "@/components/shell/Unread";

/**
 * Back arrow in a chat header. On phones the chat list is hidden while a chat is open,
 * so it carries the unread count from your other chats (this one is marked read on open).
 */
export function BackToMessages() {
  const { messages } = useUnread();
  return (
    <Link
      href="/messages"
      className="button icon-btn back-msgs"
      aria-label={messages ? `Back to messages, ${messages} unread` : "Back to messages"}
    >
      <ArrowLeft size={20} />
      {messages > 0 && <span className="count" aria-hidden>{messages > 99 ? "99+" : messages}</span>}
    </Link>
  );
}
