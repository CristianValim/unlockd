"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUnread } from "@/components/shell/Unread";

const fmt = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export type Message = { id: string; sender_id: string; body: string; created_at: string };

export function ChatThread({
  conversationId,
  userId,
  initial,
  canSend,
  compact = false,
  autoFocus = false,
}: {
  conversationId: string;
  userId: string;
  initial: Message[];
  canSend: boolean;
  /** Mini chat window in the corner. */
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const inputId = useId();
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const supabase = useRef(createClient()).current;
  const { refresh } = useUnread();

  // Reading the chat clears its unread messages; new messages that arrive while it is open count as read too.
  const lastIncoming = [...messages].reverse().find((m) => m.sender_id !== userId)?.id;
  useEffect(() => {
    void supabase.rpc("mark_conversation_read", { p_conversation: conversationId }).then(() => refresh());
  }, [supabase, conversationId, lastIncoming, refresh]);

  useEffect(() => {
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          const m = payload.new as Message;
          setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, conversationId]);

  useEffect(() => {
    // Braces matter: newer browsers return a Promise from scrollIntoView, and an effect must not return one.
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setError(null);
    const { data, error } = await supabase
      .from("messages")
      .insert({ conversation_id: conversationId, sender_id: userId, body })
      .select("id, sender_id, body, created_at")
      .single();
    if (error) {
      setError(error.message.includes("rate_limited") ? "You've sent a lot of messages in the last hour. Try again later." : "Message not sent. Try again.");
      return;
    }
    setDraft("");
    setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data]));
  }

  return (
    <>
      <div className={`chat${compact ? " compact" : ""}`} aria-live="polite">
        {messages.length === 0 && <p className="muted" style={{ textAlign: "center" }}>No messages yet. Say hello.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.sender_id === userId ? "mine" : ""}`}>
            {m.body}
            <time dateTime={m.created_at}>{fmt(m.created_at)}</time>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      {canSend ? (
        <form onSubmit={send} className="composer">
          <label htmlFor={inputId} className="sr-only">Message</label>
          <textarea
            id={inputId}
            rows={1}
            autoFocus={autoFocus}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e);
            }}
            maxLength={4000}
            placeholder="Write a message"
          />
          <button type="submit" className="icon-btn send" aria-label="Send" disabled={!draft.trim()}>
            <SendHorizontal size={18} />
          </button>
        </form>
      ) : (
        <p className="muted composer">This chat is closed because one of you blocked the other.</p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
