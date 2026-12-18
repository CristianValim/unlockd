"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";
import type { ChatMessage } from "@/lib/data";
import { announceSent } from "@/components/chat/events";

const fmt = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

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
  name: string;
  draft?: string;
  /** Mini chat window in the corner. */
  compact?: boolean;
}) {
  const inputId = useId();
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState(draft ?? "");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  function send(e: React.FormEvent) {
    e.preventDefault();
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
        {messages.length === 0 && <p className="muted" style={{ textAlign: "center" }}>Say hello to {name}.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.mine ? "mine" : ""}`}>
            <span className="sr-only">{m.mine ? "You" : name}: </span>
            {m.body}
            <time dateTime={m.createdAt}>{fmt(m.createdAt)}</time>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="composer" onSubmit={send}>
        <label htmlFor={inputId} className="sr-only">Message</label>
        <textarea
          id={inputId}
          autoFocus={compact}
          rows={1}
          maxLength={4000}
          placeholder={`Message ${name}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) send(e);
          }}
        />
        <button type="submit" className="icon-btn send" aria-label="Send" disabled={!text.trim()}>
          <SendHorizontal size={18} />
        </button>
      </form>
    </>
  );
}
