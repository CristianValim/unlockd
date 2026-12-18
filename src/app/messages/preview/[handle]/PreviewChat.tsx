"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/lib/data";
import { clockTime } from "@/lib/format";
import { announceSent } from "@/components/chat/events";
import { Composer } from "@/components/chat/Composer";
import { DaySeparated } from "@/components/chat/DaySeparated";

/** Sample chat: messages stay in this tab only. The real chat lives at /messages/[conversationId]. */
export function PreviewChat({
  conversationId,
  initial,
  name,
  draft,
  compact = false,
}: {
  /** "sample:<handle>", so the chat list can show what was just sent. */
  conversationId: string;
  initial: ChatMessage[];
  /** First name of the sample person. */
  name: string;
  draft?: string;
  /** Mini chat window in the corner. */
  compact?: boolean;
}) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState(draft ?? "");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  function send() {
    const body = text.trim();
    if (!body) return;
    const createdAt = new Date().toISOString();
    setMessages((m) => [...m, { id: crypto.randomUUID(), mine: true, body, createdAt }]);
    setText("");
    announceSent({ conversationId, body, createdAt });
  }

  return (
    <>
      <div className={`chat${compact ? " compact" : ""}`} role="log" aria-live="off" aria-label={`Chat with ${name}`}>
        {messages.length === 0 && <p className="muted chat-empty">Say hello to {name}.</p>}
        <DaySeparated
          items={messages}
          at={(m) => m.createdAt}
          keyOf={(m) => m.id}
          render={(m) => (
            <div className={`bubble ${m.mine ? "mine" : ""}`}>
              <span className="sr-only">{m.mine ? "You" : name}: </span>
              {m.body}
              <time dateTime={m.createdAt} suppressHydrationWarning>{clockTime(m.createdAt)}</time>
            </div>
          )}
        />
        <div ref={end} />
      </div>
      <p className="chat-note">Sample chat. Messages you send stay in this tab and aren&apos;t delivered.</p>
      <Composer value={text} onChange={setText} onSend={send} placeholder={`Message ${name}`} autoFocus={compact} />
    </>
  );
}
