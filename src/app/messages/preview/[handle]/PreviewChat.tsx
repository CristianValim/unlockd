"use client";

import { useEffect, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";
import type { ChatMessage } from "@/lib/data";

const fmt = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Sample chat: messages stay in this tab only. The real chat lives at /messages/[conversationId]. */
export function PreviewChat({ initial, name, draft }: { initial: ChatMessage[]; name: string; draft?: string }) {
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
    setMessages((m) => [...m, { id: crypto.randomUUID(), mine: true, body, createdAt: new Date().toISOString() }]);
    setText("");
  }

  return (
    <>
      <div className="chat" aria-live="polite">
        {messages.length === 0 && <p className="muted" style={{ textAlign: "center" }}>Say hello to {name}.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.mine ? "mine" : ""}`}>
            {m.body}
            <time dateTime={m.createdAt}>{fmt(m.createdAt)}</time>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="composer" onSubmit={send}>
        <label htmlFor="msg" className="sr-only">Message</label>
        <textarea
          id="msg"
          rows={1}
          maxLength={4000}
          placeholder={`Message ${name}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) send(e);
          }}
        />
        <button type="submit" className="icon-btn" style={{ background: "var(--lilac)", color: "var(--lilac-ink)", width: "2.75rem", height: "2.75rem" }} aria-label="Send" disabled={!text.trim()}>
          <SendHorizontal size={18} />
        </button>
      </form>
    </>
  );
}
