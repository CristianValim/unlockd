"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import {
  clearNotifications,
  getConversations,
  getNotifications,
  getSampleChat,
  markNotificationsRead,
  getPeopleById as peopleById,
  type ChatMessage,
  type ConversationSummary,
  type Notification,
  type ProfileSummary,
} from "@/lib/data";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function session() {
  try {
    const { supabase, user } = await getCurrentUser();
    return user ? { supabase, userId: user.id } : null;
  } catch {
    return null;
  }
}

/** Notifications for the bell popover. */
export async function loadNotifications(): Promise<Notification[]> {
  if (!(await session())) return [];
  return getNotifications();
}

export async function markNotificationsSeen(): Promise<void> {
  await markNotificationsRead();
  revalidatePath("/", "layout");
}

export async function clearAllNotifications(): Promise<boolean> {
  const ok = await clearNotifications();
  revalidatePath("/", "layout");
  return ok;
}

/** Active chats for the messages popover. */
export async function loadConversations(): Promise<ConversationSummary[]> {
  if (!(await session())) return [];
  return getConversations();
}

export type ChatMessageRow = { id: string; sender_id: string; body: string; created_at: string };
export type LoadedChat = {
  id: string;
  userId: string;
  other: ProfileSummary;
  messages: ChatMessageRow[];
  /** False when either person blocked the other: the chat stays readable but closed. */
  canSend: boolean;
};

/** Everything a mini chat window needs. RLS only returns chats the person is part of. */
export async function loadChat(conversationId: string): Promise<LoadedChat | null> {
  if (!UUID.test(conversationId)) return null;
  const s = await session();
  if (!s) return null;
  const { data: conversation } = await s.supabase
    .from("conversations")
    .select("id, user_a, user_b")
    .eq("id", conversationId)
    .maybeSingle();
  if (!conversation) return null;
  const otherId = conversation.user_a === s.userId ? conversation.user_b : conversation.user_a;
  const [{ data: messages }, who, { data: blocked }] = await Promise.all([
    s.supabase
      .from("messages")
      .select("id, sender_id, body, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(200)
      .returns<ChatMessageRow[]>(),
    peopleById([otherId]),
    s.supabase.rpc("is_blocked_between", { a: s.userId, b: otherId }),
  ]);
  const other = who.get(otherId);
  if (!other) return null;
  return { id: conversation.id, userId: s.userId, other, messages: (messages ?? []).reverse(), canSend: !blocked };
}

/**
 * Finds or creates the chat with another account and returns its id, so the caller can
 * open it in a mini chat window. Blocks and rate limits are enforced by RLS and triggers.
 */
export async function openConversation(otherId: string): Promise<{ id: string } | { error: "auth" | "self" | "rate" | "chat" }> {
  if (!UUID.test(otherId)) return { error: "chat" };
  const s = await session();
  if (!s) return { error: "auth" };
  if (otherId === s.userId) return { error: "self" };

  const { data: existing } = await s.supabase
    .from("conversations")
    .select("id")
    .or(`and(user_a.eq.${s.userId},user_b.eq.${otherId}),and(user_a.eq.${otherId},user_b.eq.${s.userId})`)
    .maybeSingle();
  if (existing) return { id: existing.id };

  const { data, error } = await s.supabase.from("conversations").insert({ user_a: s.userId, user_b: otherId }).select("id").single();
  if (error) return { error: error.message.includes("rate_limited") ? "rate" : "chat" };
  return { id: data.id };
}

export type LoadedSampleChat = { person: ProfileSummary; messages: ChatMessage[] };

/** Sample people (dev data) get a preview chat whose messages stay in the browser tab. */
export async function loadSampleChat(handle: string): Promise<LoadedSampleChat | null> {
  if (!/^[a-z0-9_]{3,30}$/.test(handle) || !(await session())) return null;
  return getSampleChat(handle);
}
