import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ChatThread, type Message } from "./ChatThread";

export const metadata = { title: "Conversation · Unlockd" };

export default async function ConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const { supabase, user } = await requireUser(`/messages/${conversationId}`);

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, buyer_id, creator_id, creators(handle)")
    .eq("id", conversationId)
    .maybeSingle();
  if (!conversation) notFound();

  const isCreator = conversation.creator_id === user.id;
  const [{ data: messages }, { data: buyer }, { data: canBuyerSend }] = await Promise.all([
    supabase
      .from("messages")
      .select("id, sender_id, body, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at")
      .limit(500)
      .returns<Message[]>(),
    supabase.from("public_profiles").select("display_name").eq("id", conversation.buyer_id).maybeSingle(),
    isCreator ? Promise.resolve({ data: true }) : supabase.rpc("has_bought_from", { p_creator: conversation.creator_id }),
  ]);

  const creator = conversation.creators as unknown as { handle: string } | null;
  const title = isCreator ? buyer?.display_name || "Buyer" : `@${creator?.handle ?? "creator"}`;

  return (
    <main className="stack">
      <p><Link href="/messages">← Messages</Link></p>
      <h1>{title}</h1>
      <ChatThread conversationId={conversation.id} userId={user.id} initial={messages ?? []} canSend={Boolean(canBuyerSend)} />
    </main>
  );
}
