"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Message = { id: string; sender_id: string; body: string; created_at: string };

export function ChatThread({
  conversationId,
  userId,
  initial,
  canSend,
}: {
  conversationId: string;
  userId: string;
  initial: Message[];
  canSend: boolean;
}) {
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const supabase = useRef(createClient()).current;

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

  useEffect(() => bottom.current?.scrollIntoView({ block: "end" }), [messages.length]);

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
      setError("Message not sent");
      return;
    }
    setDraft("");
    setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data]));
  }

  return (
    <div className="stack">
      <div className="chat">
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.sender_id === userId ? "mine" : ""}`}>{m.body}</div>
        ))}
        {messages.length === 0 && <p className="muted">No messages yet.</p>}
        <div ref={bottom} />
      </div>
      {canSend ? (
        <form onSubmit={send} className="row" style={{ flexWrap: "nowrap" }}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={4000} placeholder="Write a message" style={{ flex: 1 }} />
          <button type="submit">Send</button>
        </form>
      ) : (
        <p className="muted">You can reply again once you have active access to one of this creator&apos;s packs.</p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
