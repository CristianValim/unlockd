"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUnread } from "@/components/shell/Unread";
import { UnblockButton } from "@/components/ui/UnblockButton";
import { clockTime } from "@/lib/format";
import { announceSent } from "./events";
import { Composer } from "./Composer";
import { DaySeparated } from "./DaySeparated";

export type Message = { id: string; sender_id: string; body: string; created_at: string; client_key?: string | null };

/** A message shown before the server confirms it: sending, or failed with the reason and a way to retry. */
type Pending = { key: string; body: string; createdAt: string; failed: string | null };
type Item = { kind: "sent"; m: Message } | { kind: "pending"; p: Pending };

/** Says why a message didn't go, in words the sender can act on. */
function reasonFor(error: { code?: string; message?: string } | null): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) return "You're offline";
  const message = error?.message ?? "";
  if (message.includes("rate_limited")) return "Too many messages this hour. Try again later";
  if (error?.code === "42501") return "You can't message this account";
  if (/fetch|network/i.test(message)) return "Couldn't reach unlockd";
  return "Something went wrong";
}

export function ChatThread({
  conversationId,
  userId,
  otherName,
  initial,
  canSend,
  blockedHandle,
  draft: startDraft = "",
  compact = false,
  autoFocus = false,
}: {
  conversationId: string;
  userId: string;
  /** The other person's display name, read out before their messages. */
  otherName: string;
  initial: Message[];
  canSend: boolean;
  /** Set when the signed-in person blocked the other one: the closed chat then offers Unblock. */
  blockedHandle?: string;
  /** Text to start the message box with, such as a question about a service. */
  draft?: string;
  /** Mini chat window in the corner. */
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const [messages, setMessages] = useState(initial);
  const [pending, setPending] = useState<Pending[]>([]);
  const [draft, setDraft] = useState(startDraft);
  const [heard, setHeard] = useState("");
  // When the other person last read this chat; null while unknown or when either of you has read receipts off.
  const [seenAt, setSeenAt] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const supabase = useRef(createClient()).current;
  const { refresh } = useUnread();
  const firstName = otherName.split(" ")[0];

  // Reading the chat clears its unread messages; new messages that arrive while it is open count as read too.
  const lastIncoming = [...messages].reverse().find((m) => m.sender_id !== userId)?.id;
  useEffect(() => {
    void supabase.rpc("mark_conversation_read", { p_conversation: conversationId }).then(() => refresh());
  }, [supabase, conversationId, lastIncoming, refresh]);

  // "Seen": asked on open, when they reply, and every 20 seconds while this tab is visible.
  const lastMine = [...messages].reverse().find((m) => m.sender_id === userId);
  const lastMineId = lastMine?.id;
  useEffect(() => {
    if (!lastMineId) return;
    let live = true;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      void supabase.rpc("conversation_seen_at", { p_conversation: conversationId }).then(({ data }) => {
        if (live) setSeenAt((data as string | null) ?? null);
      });
    };
    check();
    const t = setInterval(check, 20_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      live = false;
      clearInterval(t);
      document.removeEventListener("visibilitychange", check);
    };
  }, [supabase, conversationId, lastMineId, lastIncoming]);
  const seenId = lastMine && seenAt && Date.parse(seenAt) >= Date.parse(lastMine.created_at) ? lastMine.id : null;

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
            if (m.client_key) setPending((prev) => prev.filter((p) => p.key !== m.client_key));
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
    setPending((prev) => prev.map((x) => (x.key === p.key ? { ...x, failed: null } : x)));
    const { data, error } = await supabase
      .from("messages")
      .insert({ conversation_id: conversationId, sender_id: userId, body: p.body, client_key: p.key })
      .select("id, sender_id, body, created_at, client_key")
      .single<Message>();
    if (error || !data) {
      setPending((prev) => prev.map((x) => (x.key === p.key ? { ...x, failed: reasonFor(error) } : x)));
      return;
    }
    setPending((prev) => prev.filter((x) => x.key !== p.key));
    setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data]));
    announceSent({ conversationId, body: data.body, createdAt: data.created_at });
  }

  function send() {
    const body = draft.trim();
    if (!body) return;
    // Clearing the box at once means a second Enter has nothing to send twice.
    setDraft("");
    const p: Pending = { key: crypto.randomUUID(), body, createdAt: new Date().toISOString(), failed: null };
    setPending((prev) => [...prev, p]);
    void deliver(p);
  }

  const discard = (key: string) => setPending((prev) => prev.filter((x) => x.key !== key));

  const items: Item[] = [
    ...messages.map((m): Item => ({ kind: "sent", m })),
    ...pending.map((p): Item => ({ kind: "pending", p })),
  ];

  return (
    <>
      <div className={`chat${compact ? " compact" : ""}`} role="log" aria-live="off" aria-label={`Chat with ${otherName}`}>
        {items.length === 0 && <p className="muted chat-empty">Say hello to {firstName}.</p>}
        <DaySeparated
          items={items}
          at={(i) => (i.kind === "sent" ? i.m.created_at : i.p.createdAt)}
          keyOf={(i) => (i.kind === "sent" ? i.m.id : i.p.key)}
          render={(i) => {
            if (i.kind === "sent") {
              const mine = i.m.sender_id === userId;
              return (
                <div className={`bubble ${mine ? "mine" : ""}`}>
                  <span className="sr-only">{mine ? "You" : otherName}: </span>
                  {i.m.body}
                  <time dateTime={i.m.created_at} suppressHydrationWarning>
                    {clockTime(i.m.created_at)}
                    {i.m.id === seenId && " · Seen"}
                  </time>
                </div>
              );
            }
            const p = i.p;
            return (
              <div className="bubble mine" data-state={p.failed ? "failed" : "sending"}>
                <span className="sr-only">You: </span>
                {p.body}
                {p.failed ? (
                  <span className="meta" role="alert">
                    Not sent: {p.failed} ·{" "}
                    <button type="button" className="link" onClick={() => void deliver(p)}>Retry</button>
                    {" · "}
                    <button type="button" className="link" onClick={() => discard(p.key)}>Remove</button>
                  </span>
                ) : (
                  <span className="meta">Sending…</span>
                )}
              </div>
            );
          }}
        />
        <div ref={bottom} />
      </div>
      {/* Only messages from the other person are read aloud; your own are already on screen as you send them. */}
      <p className="sr-only" aria-live="polite">{heard}</p>
      {canSend ? (
        <Composer value={draft} onChange={setDraft} onSend={send} placeholder={`Message ${firstName}`} autoFocus={autoFocus} />
      ) : blockedHandle ? (
        <div className="chat-closed">
          <p>You blocked @{blockedHandle}. Neither of you can send messages here.</p>
          <UnblockButton handle={blockedHandle} />
        </div>
      ) : (
        <div className="chat-closed">
          <p>This chat is closed because one of you blocked the other.</p>
        </div>
      )}
    </>
  );
}
