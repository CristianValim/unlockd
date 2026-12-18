"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useUnread } from "@/components/shell/Unread";
import { announceSent } from "./events";

const fmt = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export type Message = { id: string; sender_id: string; body: string; created_at: string };

/** A message shown before the server confirms it: sending, or failed with a way to retry. */
type Pending = { key: string; body: string; createdAt: string; failed: boolean };

export function ChatThread({
  conversationId,
  userId,
  otherName,
  initial,
  canSend,
  compact = false,
  autoFocus = false,
}: {
  conversationId: string;
  userId: string;
  /** The other person's display name, read out before their messages. */
  otherName: string;
  initial: Message[];
  canSend: boolean;
  /** Mini chat window in the corner. */
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const inputId = useId();
  const [messages, setMessages] = useState(initial);
  const [pending, setPending] = useState<Pending[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [heard, setHeard] = useState("");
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
          if (m.sender_id === userId) {
            // Our own message can arrive here before the insert returns: drop its "Sending…" copy.
            setPending((prev) => {
              const i = prev.findIndex((p) => !p.failed && p.body === m.body);
              return i === -1 ? prev : [...prev.slice(0, i), ...prev.slice(i + 1)];
            });
          } else {
            setHeard(`${otherName}: ${m.body}`);
          }
          setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, conversationId, userId, otherName]);

  useEffect(() => {
    // Braces matter: newer browsers return a Promise from scrollIntoView, and an effect must not return one.
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length, pending.length]);

  async function deliver(p: Pending) {
    setPending((prev) => prev.map((x) => (x.key === p.key ? { ...x, failed: false } : x)));
    const { data, error } = await supabase
      .from("messages")
      .insert({ conversation_id: conversationId, sender_id: userId, body: p.body })
      .select("id, sender_id, body, created_at")
      .single<Message>();
    if (error || !data) {
      setPending((prev) => prev.map((x) => (x.key === p.key ? { ...x, failed: true } : x)));
      if (error?.message.includes("rate_limited")) setError("You've sent a lot of messages in the last hour. Try again later.");
      return;
    }
    setPending((prev) => prev.filter((x) => x.key !== p.key));
    setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data]));
    announceSent({ conversationId, body: data.body, createdAt: data.created_at });
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    // Clearing the box at once means a second Enter has nothing to send twice.
    setDraft("");
    setError(null);
    const p: Pending = { key: crypto.randomUUID(), body, createdAt: new Date().toISOString(), failed: false };
    setPending((prev) => [...prev, p]);
    void deliver(p);
  }

  const discard = (key: string) => setPending((prev) => prev.filter((x) => x.key !== key));

  return (
    <>
      <div className={`chat${compact ? " compact" : ""}`} role="log" aria-live="off" aria-label={`Chat with ${otherName}`}>
        {messages.length === 0 && pending.length === 0 && <p className="muted" style={{ textAlign: "center" }}>No messages yet. Say hello.</p>}
        {messages.map((m) => {
          const mine = m.sender_id === userId;
          return (
            <div key={m.id} className={`bubble ${mine ? "mine" : ""}`}>
              <span className="sr-only">{mine ? "You" : otherName}: </span>
              {m.body}
              <time dateTime={m.created_at}>{fmt(m.created_at)}</time>
            </div>
          );
        })}
        {pending.map((p) => (
          <div key={p.key} className="bubble mine" data-state={p.failed ? "failed" : "sending"}>
            <span className="sr-only">You: </span>
            {p.body}
            {p.failed ? (
              <span className="meta" role="alert">
                Not sent ·{" "}
                <button type="button" className="link" onClick={() => void deliver(p)}>Retry</button>
                {" · "}
                <button type="button" className="link" onClick={() => discard(p.key)}>Remove</button>
              </span>
            ) : (
              <span className="meta">Sending…</span>
            )}
          </div>
        ))}
        <div ref={bottom} />
      </div>
      {/* Only messages from the other person are read aloud; your own are already on screen as you send them. */}
      <p className="sr-only" aria-live="polite">{heard}</p>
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
